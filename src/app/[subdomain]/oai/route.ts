import { NextRequest, NextResponse } from "next/server";
import { getJournalBySubdomain } from "@/lib/journal";
import prisma from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ subdomain: string }> }
) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) {
    return new NextResponse("Journal not found", { status: 404 });
  }

  const url = new URL(req.url);
  const verb = url.searchParams.get("verb");
  const identifier = url.searchParams.get("identifier");
  const metadataPrefix = url.searchParams.get("metadataPrefix");
  const from = url.searchParams.get("from");
  const until = url.searchParams.get("until");
  const set = url.searchParams.get("set");
  const resumptionToken = url.searchParams.get("resumptionToken");

  const baseUrl = `${url.protocol}//${url.host}/${subdomain}/oai`;
  const date = new Date().toISOString().split(".")[0] + "Z"; // UTC ISO 8601

  let content = "";

  // OAI-PMH 2.0 Implementation
  switch (verb) {
    case "Identify":
      content = `
        <Identify>
          <repositoryName>${journal.name}</repositoryName>
          <baseURL>${baseUrl}</baseURL>
          <protocolVersion>2.0</protocolVersion>
          <adminEmail>${journal.contactEmail || "admin@example.com"}</adminEmail>
          <earliestDatestamp>2020-01-01T00:00:00Z</earliestDatestamp>
          <deletedRecord>no</deletedRecord>
          <granularity>YYYY-MM-DDThh:mm:ssZ</granularity>
        </Identify>
      `;
      break;
      
    case "ListMetadataFormats":
      content = `
        <ListMetadataFormats>
          <metadataFormat>
            <metadataPrefix>oai_dc</metadataPrefix>
            <schema>http://www.openarchives.org/OAI/2.0/oai_dc.xsd</schema>
            <metadataNamespace>http://www.openarchives.org/OAI/2.0/oai_dc/</metadataNamespace>
          </metadataFormat>
        </ListMetadataFormats>
      `;
      break;

    case "ListSets":
      const journalIssues = await prisma.issue.findMany({
        where: { journalId: journal.id, isPublished: true },
        orderBy: { datePublished: 'desc' }
      });
      
      let setsXml = `<set><setSpec>journal</setSpec><setName>Main Journal Set</setName></set>`;
      for (const issue of journalIssues) {
          const setName = issue.title || `Vol. ${issue.volumeId ? '...' : ''} No. ${issue.number} (${issue.year})`;
          setsXml += `
          <set>
            <setSpec>issue:${issue.id}</setSpec>
            <setName>${setName.replace(/&/g, "&amp;")}</setName>
          </set>`;
      }
      content = `<ListSets>${setsXml}</ListSets>`;
      break;

    case "ListRecords":
    case "ListIdentifiers":
      if (metadataPrefix !== "oai_dc" && !resumptionToken) {
         content = `<error code="cannotDisseminateFormat">The metadata format '${metadataPrefix}' is not supported.</error>`;
         break;
      }
      
      // Build filters
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const where: any = {
        journalId: journal.id,
        status: "PUBLISHED",
        datePublished: { not: null }
      };

      if (from) {
        where.datePublished.gte = new Date(from);
      }
      if (until) {
        where.datePublished.lte = new Date(until);
      }
      
      if (set) {
        if (set.startsWith("issue:")) {
          where.issueId = set.split(":")[1];
        } else if (set !== "journal") {
          // Unknown set
          content = `<error code="noRecordsMatch">The set '${set}' does not exist.</error>`;
          break;
        }
      }
      
      const submissions = await prisma.submission.findMany({
          where,
          include: { 
            author: true, 
            journal: true,
            issue: { include: { volume: true } }
          },
          orderBy: { datePublished: 'asc' },
          take: 50 // Limit per request
      });

      if (submissions.length === 0) {
          content = `<error code="noRecordsMatch">No records matching the criteria were found.</error>`;
          break;
      }

      let recordsXml = "";
      for (const sub of submissions) {
          const subDate = sub.datePublished?.toISOString() || date;
          const escapedTitle = sub.title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          const escapedAbstract = (sub.abstract || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          
          const recordHeader = `
            <header>
                <identifier>oai:${journal.subdomain}:${sub.id}</identifier>
                <datestamp>${subDate}</datestamp>
                <setSpec>journal</setSpec>
                ${sub.issue ? `<setSpec>issue:${sub.issue.id}</setSpec>` : ""}
            </header>
          `;
          
          let recordMetadata = "";
          if (verb === "ListRecords") {
              recordMetadata = `
              <metadata>
                <oai_dc:dc xmlns:oai_dc="http://www.openarchives.org/OAI/2.0/oai_dc/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/oai_dc/ http://www.openarchives.org/OAI/2.0/oai_dc.xsd">
                    <dc:title>${escapedTitle}</dc:title>
                    <dc:creator>${sub.author.fullName}</dc:creator>
                    <dc:subject>${(sub.keywords || []).join(", ")}</dc:subject>
                    <dc:description>${escapedAbstract}</dc:description>
                    <dc:publisher>${sub.journal.publisher || journal.name}</dc:publisher>
                    <dc:date>${subDate.split('T')[0]}</dc:date>
                    <dc:type>info:eu-repo/semantics/article</dc:type>
                    <dc:type>doc-type:article</dc:type>
                    <dc:identifier>${baseUrl.replace('/oai', '')}/article/view/${sub.id}</dc:identifier>
                    ${sub.doi ? `<dc:identifier>${sub.doi}</dc:identifier>` : ''}
                    <dc:language>${sub.language || 'en'}</dc:language>
                </oai_dc:dc>
              </metadata>
              `;
          }

          recordsXml += `
          <record>
            ${recordHeader}
            ${recordMetadata}
          </record>
          `;
      }

      content = `
        <${verb}>
           ${recordsXml}
           ${submissions.length === 50 ? `<resumptionToken expirationDate="${new Date(Date.now() + 3600000).toISOString()}">NEXT_TOKEN_STUB</resumptionToken>` : ""}
        </${verb}>
      `;
      break;

    default:
      content = `<error code="badVerb">Illegal OAI verb</error>`;
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/ http://www.openarchives.org/OAI/2.0/OAI-PMH.xsd">
  <responseDate>${date}</responseDate>
  <request ${verb ? `verb="${verb}"` : ""} ${identifier ? `identifier="${identifier}"` : ""} ${metadataPrefix ? `metadataPrefix="${metadataPrefix}"` : ""}>${baseUrl}</request>
  ${content}
</OAI-PMH>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
