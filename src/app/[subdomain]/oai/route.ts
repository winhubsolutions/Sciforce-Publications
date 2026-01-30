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

    case "ListRecords":
    case "ListIdentifiers":
      if (metadataPrefix !== "oai_dc" && !resumptionToken) {
         content = `<error code="cannotDisseminateFormat">The metadata format '${metadataPrefix}' is not supported.</error>`;
         break;
      }
      
      // Fetch submissions
      // Logic for date/set filtering goes here
      // For now, return a few published items
      const submissions = await prisma.submission.findMany({
          where: {
              journalId: journal.id,
              status: "PUBLISHED",
              datePublished: { not: null }
          },
          include: { author: true, journal: true },
          take: 20
      });

      let recordsXml = "";
      for (const sub of submissions) {
          const subDate = sub.datePublished?.toISOString().split("T")[0];
          const recordHeader = `
            <header>
                <identifier>oai:${journal.subdomain}:${sub.id}</identifier>
                <datestamp>${sub.datePublished?.toISOString().split(".")[0] + "Z"}</datestamp>
                <setSpec>journal</setSpec>
            </header>
          `;
          
          let recordMetadata = "";
          if (verb === "ListRecords") {
              recordMetadata = `
              <metadata>
                <oai_dc:dc xmlns:oai_dc="http://www.openarchives.org/OAI/2.0/oai_dc/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/oai_dc/ http://www.openarchives.org/OAI/2.0/oai_dc.xsd">
                    <dc:title>${sub.title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</dc:title>
                    <dc:creator>${sub.author.fullName}</dc:creator>
                    <dc:subject>${(sub.keywords || []).join(", ")}</dc:subject>
                    <dc:description>${sub.abstract.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</dc:description>
                    <dc:publisher>${sub.journal.publisher || journal.name}</dc:publisher>
                    <dc:date>${subDate}</dc:date>
                    <dc:type>info:eu-repo/semantics/article</dc:type>
                    <dc:type>doc-type:article</dc:type>
                    <dc:identifier>${baseUrl.replace('/oai', '')}/article/${sub.id}</dc:identifier>
                    ${sub.doi ? `<dc:identifier>${sub.doi}</dc:identifier>` : ''}
                    <dc:language>${sub.language}</dc:language>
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
