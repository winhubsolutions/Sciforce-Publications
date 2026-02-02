
import { getSiteSettings } from "@/app/actions/site-settings-actions";
import { getCurrentUser } from "@/lib/auth";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  
  return {
    title: `About Us | ${settings.siteTitle}`,
    description: `Learn more about ${settings.siteTitle}`,
  };
}

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const user = await getCurrentUser();
  
  const primaryColor = settings.primaryColor || "#007ab2";

  return (
    <div className="min-h-screen bg-white font-sans text-[#333] flex flex-col">
      <PublicNavbar 
        title={settings.siteTitle}
        logoUrl={settings.logoUrl}
        primaryColor={primaryColor}
        menuItems={settings.navigationItems}
        user={user}
        dashboardUrl={user?.isSiteAdmin ? "/site-admin" : "/dashboard"}
      />

      <PublicHero
        title="About Us"
        description={settings.siteDescription}
        show={true}
        primaryColor={primaryColor}
      />

      <main className="max-w-7xl mx-auto px-6 py-16 flex-1 w-full bg-slate-50">
         <div className="max-w-3xl mx-auto space-y-12">
            <section className="bg-white p-10 rounded-xl shadow-lg border border-slate-100">
                <h2 className="text-3xl font-bold text-slate-900 mb-6">Our Mission</h2>
                <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
                    <p>
                        {settings.homepageContent || "Welcome to our journal platform. We are dedicated to providing a robust, open-access platform for academic publishing and knowledge dissemination."}
                    </p>
                    <p className="mt-4">
                        SciForce is a modern publishing platform designed to host high-quality, peer-reviewed academic journals across diverse disciplines. Our mission is to advance global knowledge by providing researchers with a seamless, efficient, and transparent publishing experience.
                    </p>
                </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-xl shadow-md border border-slate-100">
                    <h3 className="text-xl font-bold text-slate-800 mb-4">Open Access</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        We believe that knowledge should be freely accessible to all. All journals hosted on our platform follow open-access principles, ensuring that research can be read, shared, and built upon without barriers.
                    </p>
                </div>
                <div className="bg-white p-8 rounded-xl shadow-md border border-slate-100">
                    <h3 className="text-xl font-bold text-slate-800 mb-4">Peer Review</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        Maintaining the highest academic standards is our priority. Our platform provides editors with powerful tools to manage rigorous double-blind peer review processes, ensuring the integrity of published research.
                    </p>
                </div>
            </section>

            <section className="text-center py-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Join Our Community</h2>
                <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
                    Whether you are a researcher looking for a home for your latest work, or an institution interested in hosting a journal, SciForce provides the tools and visibility you need.
                </p>
                <div className="flex justify-center gap-4">
                    <a 
                        href="/register" 
                        className="px-8 py-3 text-white font-bold rounded-md transition-all shadow-lg hover:scale-105"
                        style={{ backgroundColor: primaryColor }}
                    >
                        Get Started
                    </a>
                    <a 
                        href="/contact" 
                        className="px-8 py-3 bg-white text-slate-800 font-bold rounded-md border border-slate-200 transition-all hover:bg-slate-50 hover:scale-105"
                    >
                        Contact Us
                    </a>
                </div>
            </section>
         </div>
      </main>

      <PublicFooter 
        siteTitle={settings.siteTitle}
        content={settings.siteDescription}
        links={settings.footerLinks} 
      />
    </div>
  );
}
