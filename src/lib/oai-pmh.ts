import prisma from "@/lib/prisma";
import { getBaseUrl } from "@/lib/domain-utils";
import { Submission, Journal, User } from "@prisma/client";

export interface OAIPMHParams {
  verb: string;
  identifier?: string;
  metadataPrefix?: string;
  from?: string;
  until?: string;
  set?: string;
  resumptionToken?: string;
}

type SubmissionWithRelations = Submission & {
  journal: Journal;
  author: User;
};

export async function handleOAIPMH(params: OAIPMHParams, journalId?: string) {
  const { verb, metadataPrefix, identifier, from, until, set } = params;
  const baseUrl = getBaseUrl();
  const repositoryName = "SciForce Journals Network";
  const adminEmail = "metadata@sciforce.org";
  const earliestDatestamp = "2024-01-01T00:00:00Z";

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/" 
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/ http://www.openarchives.org/OAI/2.0/OAI-PMH.xsd">
  <responseDate>${new Date().toISOString()}</responseDate>
  <request verb="${verb}"${metadataPrefix ? ` metadataPrefix="${metadataPrefix}"` : ""}${identifier ? ` identifier="${identifier}"` : ""}>${baseUrl}/oai</request>`;

  try {
    switch (verb) {
      case "Identify":
        xml += `
  <Identify>
    <repositoryName>${repositoryName}</repositoryName>
    <baseURL>${baseUrl}/oai</baseURL>
    <protocolVersion>2.0</protocolVersion>
    <adminEmail>${adminEmail}</adminEmail>
    <earliestDatestamp>${earliestDatestamp}</earliestDatestamp>
    <deletedRecord>no</deletedRecord>
    <granularity>YYYY-MM-DDThh:mm:ssZ</granularity>
  </Identify>`;
        break;

      case "ListMetadataFormats":
        xml += `
  <ListMetadataFormats>
    <metadataFormat>
      <metadataPrefix>oai_dc</metadataPrefix>
      <schema>http://www.openarchives.org/OAI/2.0/oai_dc.xsd</schema>
      <metadataNamespace>http://www.openarchives.org/OAI/2.0/oai_dc/</metadataNamespace>
    </metadataFormat>
  </ListMetadataFormats>`;
        break;

      case "ListSets":
        const journals = await prisma.journal.findMany({ select: { id: true, name: true, subdomain: true } });
        xml += `
  <ListSets>`;
        for (const j of journals) {
          xml += `
    <set>
      <setSpec>${j.subdomain}</setSpec>
      <setName>${j.name}</setName>
    </set>`;
        }
        xml += `
  </ListSets>`;
        break;

      case "GetRecord":
        if (!identifier || !metadataPrefix) {
          xml += `\n  <error code="badArgument">Identifier and metadataPrefix are required</error>`;
          break;
        }
        if (metadataPrefix !== "oai_dc") {
          xml += `\n  <error code="cannotDisseminateFormat">Format not supported</error>`;
          break;
        }

        const subId = identifier.split(":").pop();
        if (!subId) {
          xml += `\n  <error code="idDoesNotExist">Invalid format</error>`;
          break;
        }

        const submission = await prisma.submission.findUnique({
          where: { id: subId },
          include: { journal: true, author: true }
        }) as SubmissionWithRelations | null;

        if (!submission || submission.status !== "PUBLISHED") {
          xml += `\n  <error code="idDoesNotExist">Record not found</error>`;
          break;
        }

        xml += `
  <GetRecord>
    ${renderRecord(submission)}
  </GetRecord>`;
        break;

      case "ListIdentifiers":
      case "ListRecords":
        if (!metadataPrefix) {
          xml += `\n  <error code="badArgument">metadataPrefix is required</error>`;
          break;
        }
        if (metadataPrefix !== "oai_dc") {
          xml += `\n  <error code="cannotDisseminateFormat">Format not supported</error>`;
          break;
        }

        const where: any = { status: "PUBLISHED" }; // eslint-disable-line @typescript-eslint/no-explicit-any
        if (set) where.journal = { subdomain: set };
        if (journalId) where.journalId = journalId;
        
        // Date filters
        if (from || until) {
          where.datePublished = {};
          if (from) where.datePublished.gte = new Date(from);
          if (until) where.datePublished.lte = new Date(until);
        }

        const submissions = await prisma.submission.findMany({
          where,
          include: { journal: true, author: true },
          take: 50,
          orderBy: { datePublished: "desc" }
        }) as SubmissionWithRelations[];

        if (submissions.length === 0) {
          xml += `\n  <error code="noRecordsMatch">No records found</error>`;
          break;
        }

        xml += `
  <${verb}>`;
        for (const s of submissions) {
          if (verb === "ListIdentifiers") {
            xml += `
    <header>
      <identifier>oai:sciforce.org:${s.id}</identifier>
      <datestamp>${(s.datePublished || s.dateSubmitted).toISOString()}</datestamp>
      <setSpec>${s.journal.subdomain}</setSpec>
    </header>`;
          } else {
            xml += renderRecord(s);
          }
        }
        xml += `
  </${verb}>`;
        break;

      default:
        xml += `\n  <error code="badVerb">Illegal verb</error>`;
    }
  } catch (error) {
    console.error("OAI-PMH Error:", error);
    xml += `\n  <error code="badArgument">An internal error occurred</error>`;
  }

  xml += `\n</OAI-PMH>`;
  return xml;
}

function renderRecord(s: SubmissionWithRelations) {
  // Get all authors
  let authors: string[] = [];
  if (s.authorsJson && Array.isArray(s.authorsJson)) {
    authors = (s.authorsJson as { name: string }[]).map(a => a.name);
  } else {
    authors = [s.author.fullName];
  }

  return `
    <record>
      <header>
        <identifier>oai:sciforce.org:${s.id}</identifier>
        <datestamp>${(s.datePublished || s.dateSubmitted).toISOString()}</datestamp>
        <setSpec>${s.journal.subdomain}</setSpec>
      </header>
      <metadata>
        <oai_dc:dc xmlns:oai_dc="http://www.openarchives.org/OAI/2.0/oai_dc/"
                   xmlns:dc="http://purl.org/dc/elements/1.1/"
                   xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                   xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/oai_dc/ http://www.openarchives.org/OAI/2.0/oai_dc.xsd">
          <dc:title>${escapeXml(s.title)}</dc:title>
          ${authors.map(a => `<dc:creator>${escapeXml(a)}</dc:creator>`).join('\n          ')}
          <dc:subject>${escapeXml(s.keywords?.join(", ") || "")}</dc:subject>
          <dc:description>${escapeXml(s.abstract || "")}</dc:description>
          <dc:publisher>${escapeXml(s.journal.name)}</dc:publisher>
          <dc:date>${(s.datePublished || s.dateSubmitted).toISOString().split("T")[0]}</dc:date>
          <dc:type>info:eu-repo/semantics/article</dc:type>
          <dc:type>Text.Serial.Journal</dc:type>
          <dc:format>application/pdf</dc:format>
          <dc:identifier>${escapeXml(s.doi || "")}</dc:identifier>
          <dc:language>${s.language || "en"}</dc:language>
          <dc:rights>Copyright (c) ${new Date().getFullYear()} ${escapeXml(s.journal.name)}</dc:rights>
        </oai_dc:dc>
      </metadata>
    </record>`;
}

function escapeXml(unsafe: string) {
  if (!unsafe) return "";
  return unsafe.replace(/[<>&"']/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case '"': return "&quot;";
      case "'": return "&apos;";
      default: return c;
    }
  });
}
