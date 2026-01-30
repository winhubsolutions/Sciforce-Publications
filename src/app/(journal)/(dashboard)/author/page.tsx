import Link from "next/link";
import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { format } from "date-fns";

export default async function AuthorDashboard({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) {
     return <div>Journal not found</div>;
  }

  // Fetch submissions for the current user (mocked user for now)
  // In a real app we would get the session user.
  // We'll use the 'mock-user-id' or assume the user is the one from the seed or auth context.
  // For MVP, since we don't have full auth, we fallback to fetching all submissions for this journal 
  // OR we assume we are 'user-1' (seed author).
  // Let's limit to journalId to at least be tenant-scoped.
  
  const submissions = await prisma.submission.findMany({
    where: {
        journalId: journal.id,
        // authorId: session.user.id // TODO: Restore this when auth is fully live
    },
    include: {
        section: true,
        auditLogs: {
            take: 1,
            orderBy: { createdAt: 'desc' }
        }
    },
    orderBy: { dateSubmitted: 'desc' }
  });

  // OJS-style Stage Labels
  const stageLabels: Record<string, string> = {
    "SUBMISSION": "Submission",
    "REVIEW": "Review",
    "COPYEDITING": "Copyediting",
    "PRODUCTION": "Production"
  };

  // OJS-style Status Labels (Often just "Queued", "Published" etc)
  const statusLabels: Record<string, string> = {
    "SUBMITTED": "Incomplete", // Or 'Queued'
    "IN_REVIEW": "In Review",
    "ACCEPTED": "Accepted",
    "REJECTED": "Declined",
    "PUBLISHED": "Published",
    "ARCHIVED": "Archived"
  };

  return (
    <div className="p-6 bg-white min-h-screen">
      {/* OJS Header: Simple, text-based navigation/title */}
      <div className="mb-6 border-b border-gray-300 pb-2 flex justify-between items-end">
        <div>
            <h1 className="text-2xl font-semibold text-gray-800">Submissions</h1>
            <nav className="text-sm text-gray-600 mt-1 flex gap-2">
                <span className="font-bold text-gray-900 border-b-2 border-primary-600">My Queue</span>
                <span className="text-gray-400">|</span>
                <span className="hover:text-primary-600 cursor-pointer">Archives</span>
            </nav>
        </div>
        <div>
            <Link 
                href={`/${subdomain}/dashboard/author/submit`}
                className="text-sm bg-primary-700 text-white px-3 py-1.5 rounded-sm hover:bg-primary-800"
            >
                New Submission
            </Link>
        </div>
      </div>

      {/* Dense Table */}
      <div className="border border-gray-300 rounded-sm overflow-hidden">
        <table className="w-full text-sm text-left">
            <thead className="bg-gray-100 text-gray-700 font-semibold border-b border-gray-300">
                <tr>
                    <th className="p-2 border-r border-gray-200 w-16 text-center">ID</th>
                    <th className="p-2 border-r border-gray-200">Date</th> {/* Changed Title to Date sort usually, but keeping USER req order */}
                    <th className="p-2 border-r border-gray-200">Sec</th>
                    <th className="p-2 border-r border-gray-200">Authors</th>
                    <th className="p-2 border-r border-gray-200">Title</th>
                    <th className="p-2 border-r border-gray-200">Stage</th>
                    <th className="p-2 border-r border-gray-200">Status</th>
                    <th className="p-2 text-center w-24">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
                {submissions.length === 0 ? (
                    <tr>
                        <td colSpan={8} className="p-4 text-center text-gray-500 italic">
                            No submissions found.
                        </td>
                    </tr>
                ) : (
                    submissions.map(sub => {
                        const lastActivity = sub.auditLogs[0];
                        return (
                            <tr key={sub.id} className="hover:bg-blue-50/50 transition-colors even:bg-gray-50">
                                <td className="p-2 border-r border-gray-200 text-center font-mono text-xs text-gray-500">
                                    {sub.id.slice(-4)}
                                </td>
                                <td className="p-2 border-r border-gray-200 whitespace-nowrap text-xs text-gray-500">
                                    {format(new Date(sub.dateSubmitted), "MM-dd")}
                                </td>
                                <td className="p-2 border-r border-gray-200 text-xs">
                                    {sub.section?.abbrev || "ART"}
                                </td>
                                <td className="p-2 border-r border-gray-200 text-xs truncate max-w-[100px]">
                                    {/* Author logic normally complex, mock for now */}
                                    Author, A.
                                </td>
                                <td className="p-2 border-r border-gray-200 font-medium text-primary-700">
                                    <Link href={`/${subdomain}/dashboard/author/submission/${sub.id}`} className="hover:underline">
                                        {sub.title}
                                    </Link>
                                    {lastActivity && (
                                        <div className="text-[10px] text-gray-400 mt-0.5">
                                            Last: {format(new Date(lastActivity.createdAt), "MMM d")} - {lastActivity.action}
                                        </div>
                                    )}
                                </td>
                                <td className="p-2 border-r border-gray-200 text-xs">
                                    {stageLabels[sub.stage] || sub.stage}
                                </td>
                                <td className="p-2 border-r border-gray-200 text-xs text-gray-600">
                                     {/* Mapping OJS status display logic */}
                                     {sub.status === "REVISIONS_REQUESTED" ? (
                                        <span className="text-red-700 font-bold bg-red-50 px-1 rounded-sm">Revisions Req</span>
                                     ) : (
                                        statusLabels[sub.status] || sub.status
                                     )}
                                </td>
                                <td className="p-2 text-center">
                                    <Link 
                                        href={`/${subdomain}/dashboard/author/submission/${sub.id}`}
                                        className="text-primary-700 hover:text-primary-900 text-xs font-bold border border-primary-200 bg-primary-50 px-2 py-0.5 rounded-sm"
                                    >
                                        View
                                    </Link>
                                </td>
                            </tr>
                        );
                    })
                )}
            </tbody>
        </table>
      </div>
      
      {/* OJS Footer / Legend */}
      <div className="mt-4 text-xs text-gray-500">
        <span className="font-semibold">Legend:</span> View your submission details, track peer review progress, and upload revised files.
      </div>
    </div>
  );
}
