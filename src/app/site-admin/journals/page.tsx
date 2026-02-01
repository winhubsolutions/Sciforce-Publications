import prisma from "@/lib/prisma";
import Link from "next/link";
import { Plus, ExternalLink, Edit, Shield } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { encode } from "next-auth/jwt";
import { redirect } from "next/navigation";

async function generateSSOToken(userId: string) {
  const secret = process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production";
  const validUntil = Date.now() + 5 * 60 * 1000;
  return await encode({
      token: { sub: userId, id: userId, validUntil },
      secret,
      salt: 'sso-custom-salt',
      maxAge: 300
  });
}

export const dynamic = 'force-dynamic';

export default async function HostedJournalsPage() {
  const user = await getCurrentUser();
  if (!user) return redirect("/login");
  
  const journals = await prisma.journal.findMany({
    orderBy: { name: 'asc' },
    include: {
        _count: {
            select: { issues: true, submissions: true }
        }
    }
  });

  const ssoToken = await generateSSOToken(user.id);

  const rootDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || 
                     (process.env.NODE_ENV === "production" ? "nistpay.in" : "localhost:3000");
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Hosted Journals</h2>
            <p className="text-sm text-slate-500">Manage all journals hosted on this platform.</p>
        </div>
        <Link 
            href="/site-admin/journals/create"
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
            <Plus className="w-4 h-4" />
            Create Journal
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm font-semibold">
            <tr>
              <th className="px-6 py-4">Journal Name</th>
              <th className="px-6 py-4">Domain</th>
              <th className="px-6 py-4 text-center">Submissions</th>
              <th className="px-6 py-4 text-center">Issues</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {journals.map((journal) => (
              <tr key={journal.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{journal.name}</td>
                <td className="px-6 py-4 text-slate-500">
                    <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-mono">
                        {journal.subdomain}.{rootDomain}
                    </span>
                </td>
                <td className="px-6 py-4 text-center text-slate-500">{journal._count.submissions}</td>
                <td className="px-6 py-4 text-center text-slate-500">{journal._count.issues}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-3 text-sm">
                    <Link 
                      href={`${protocol}://${journal.subdomain}.${rootDomain}`}
                      target="_blank"
                      className="text-slate-400 hover:text-blue-600"
                      title="View Site"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <Link 
                      href={`${protocol}://${journal.subdomain}.${rootDomain}/api/auth/sso?token=${ssoToken}`}
                      target="_blank"
                      className="text-slate-400 hover:text-indigo-600"
                      title="Direct Admin Access"
                    >
                      <Shield className="w-4 h-4" />
                    </Link>
                    <Link 
                      href={`/site-admin/journals/${journal.id}`}
                      className="text-slate-400 hover:text-slate-600"
                      title="Edit Settings"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
