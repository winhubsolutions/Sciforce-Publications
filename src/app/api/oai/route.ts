import { NextRequest, NextResponse } from "next/server";
import { handleOAIPMH } from "@/lib/oai-pmh";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  return processOAIRequest(request);
}

export async function POST(request: NextRequest) {
  return processOAIRequest(request);
}

async function processOAIRequest(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const verb = searchParams.get("verb");
  const identifier = searchParams.get("identifier");
  const metadataPrefix = searchParams.get("metadataPrefix");
  const from = searchParams.get("from");
  const until = searchParams.get("until");
  const set = searchParams.get("set");
  const resumptionToken = searchParams.get("resumptionToken");

  // Determine journal context from subdomain
  const hostname = request.headers.get('host') || '';
  let journalId: string | undefined;

  let subdomain: string | null = null;
  if (hostname.includes('localhost')) {
    const parts = hostname.split('.');
    if (parts.length > 1 && parts[0] !== 'localhost') {
      subdomain = parts[0];
    }
  } else {
    const parts = hostname.split('.');
    if (parts.length >= 3) {
      subdomain = parts[0];
    }
  }

  if (subdomain && subdomain !== 'www') {
    const journal = await prisma.journal.findFirst({
      where: { subdomain }
    });
    if (journal) {
      journalId = journal.id;
    }
  }

  const xml = await handleOAIPMH({
    verb: verb || "",
    identifier: identifier || undefined,
    metadataPrefix: metadataPrefix || undefined,
    from: from || undefined,
    until: until || undefined,
    set: set || undefined,
    resumptionToken: resumptionToken || undefined
  }, journalId);

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=UTF-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
