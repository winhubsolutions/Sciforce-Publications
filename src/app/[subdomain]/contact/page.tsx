
import { getJournalBySubdomain, JournalWithMenus } from "@/lib/journal";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { getNavigationMenu, getFooterMenu } from "@/lib/navigation-utils";
import StatTracker from "@/components/stats/StatTracker";
import Link from "next/link";
import { Metadata } from "next";

import { Mail, Phone, MapPin, User, Building, Headphones } from "lucide-react";

export async function generateMetadata({ params }: { params: Promise<{ subdomain: string }> }): Promise<Metadata> {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  
  if (!journal) return { title: 'Contact' };

  return {
    title: `Contact | ${journal.name}`,
    description: `Contact information for ${journal.name}`,
  };
}

export default async function ContactPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain) as JournalWithMenus;
  const user = await getCurrentUser();
  
  if (!journal) notFound();

  const menuItems = getNavigationMenu(journal.navigationMenus);
  const footerItems = getFooterMenu(journal.navigationMenus);
  const primaryColor = journal.primaryColor || "#007ab2";

  return (
    <div className="min-h-screen bg-white font-sans text-[#333] flex flex-col">
      <PublicNavbar 
        title={journal.name}
        logoUrl={journal.logoUrl}
        primaryColor={primaryColor}
        menuItems={menuItems}
        user={user}
        dashboardUrl="/dashboard"
      />

      <StatTracker 
        journalId={journal.id} 
        type="JOURNAL_HOME" 
      />

      <PublicHero
        title="Contact"
        description={`Contact information for ${journal.name}`}
        show={true}
        primaryColor={primaryColor}
        heroBackgroundUrl={journal.heroBackgroundUrl}
      />

      <main className="max-w-7xl mx-auto px-6 py-16 flex-1 w-full bg-slate-50">
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Mailing Address Card */}
            <div className="bg-white p-8 rounded-sm shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-slate-100 rounded-full" style={{ color: primaryColor }}>
                        <MapPin className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Mailing Address</h2>
                </div>
                
                <div className="whitespace-pre-line text-slate-600 leading-relaxed pl-14 border-l-2 border-slate-100 italic">
                    {journal.contactAddress || `123 Science Boulevard
Innovation District, Tech City
CA 94043, USA`}
                </div>
            </div>

            {/* Principal Contact Card */}
            <div className="bg-white p-8 rounded-sm shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-slate-100 rounded-full" style={{ color: primaryColor }}>
                        <User className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Principal Contact</h2>
                </div>

                <div className="space-y-6">
                    <div>
                        <div className="font-bold text-lg text-slate-800 mb-1">{journal.contactName || "Dr. John Smith"}</div>
                        <div className="flex items-start gap-2 text-slate-500 text-sm leading-snug mb-4">
                             <Building className="w-4 h-4 mt-0.5 flex-shrink-0" />
                             <span>{journal.contactAffiliation || "University of Science"}</span>
                        </div>
                    </div>
                    
                    <div className="space-y-3 pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-3 text-sm">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <a href={`mailto:${journal.contactEmail || "editor@example.com"}`} className="text-slate-600 hover:text-[#007ab2] transition-colors hover:underline">
                                {journal.contactEmail || "editor@example.com"}
                            </a>
                        </div>
                        
                        <div className="flex items-center gap-3 text-sm">
                            <Phone className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-600">{journal.contactPhone || "+1 (555) 123-4567"}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Support Contact Card */}
            <div className="bg-white p-8 rounded-sm shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-slate-100 rounded-full" style={{ color: primaryColor }}>
                        <Headphones className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Support Contact</h2>
                </div>

                <div className="space-y-6">
                    <div>
                         <div className="font-bold text-lg text-slate-800 mb-1">{journal.supportName || "Technical Support Team"}</div>
                         <p className="text-sm text-slate-500 italic">For technical assistance and platform inquiries.</p>
                    </div>
                    
                    <div className="space-y-3 pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-3 text-sm">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <a href={`mailto:${journal.supportEmail || "support@sciforce.com"}`} className="text-slate-600 hover:text-[#007ab2] transition-colors hover:underline">
                                {journal.supportEmail || "support@sciforce.com"}
                            </a>
                        </div>
                        
                        <div className="flex items-center gap-3 text-sm">
                            <Phone className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-600">{journal.supportPhone || "+1 (555) 987-6543"}</span>
                        </div>
                    </div>
                </div>
            </div>

         </div>
      </main>

      <PublicFooter 
        siteTitle={journal.name}
        content={journal.footerContent}
        links={footerItems} 
      />
    </div>
  );
}
