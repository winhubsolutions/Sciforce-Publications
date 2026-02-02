
import { getSiteSettings } from "@/app/actions/site-settings-actions";
import { getCurrentUser } from "@/lib/auth";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { Metadata } from "next";
import { Mail, MapPin, Globe, Facebook, Twitter, Linkedin, Instagram } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  
  return {
    title: `Contact Us | ${settings.siteTitle}`,
    description: `Contact information for ${settings.siteTitle}`,
  };
}

export default async function ContactPage() {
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
        title="Contact Us"
        description={`Get in touch with the ${settings.siteTitle} team`}
        show={true}
        primaryColor={primaryColor}
      />

      <main className="max-w-7xl mx-auto px-6 py-16 flex-1 w-full bg-slate-50">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            
            {/* Contact Information */}
            <div className="space-y-8">
                <div>
                   <h2 className="text-3xl font-bold text-slate-900 mb-4">Get in Touch</h2>
                   <p className="text-slate-600 leading-relaxed">
                      Have questions about our platform or journals? Our team is here to help. 
                      Reach out to us through any of the following channels.
                   </p>
                </div>

                <div className="space-y-6">
                    {settings.contactAddress && (
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-white rounded-lg shadow-sm border border-slate-100" style={{ color: primaryColor }}>
                                <MapPin className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800">Our Office</h3>
                                <p className="text-slate-600 whitespace-pre-line">{settings.contactAddress}</p>
                            </div>
                        </div>
                    )}

                    {settings.contactEmail && (
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-white rounded-lg shadow-sm border border-slate-100" style={{ color: primaryColor }}>
                                <Mail className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800">Email Us</h3>
                                <a href={`mailto:${settings.contactEmail}`} className="text-slate-600 hover:underline" style={{ color: primaryColor }}>
                                    {settings.contactEmail}
                                </a>
                            </div>
                        </div>
                    )}

                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-white rounded-lg shadow-sm border border-slate-100" style={{ color: primaryColor }}>
                            <Globe className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800">Support Hours</h3>
                            <p className="text-slate-600">Monday - Friday, 9:00 AM - 5:00 PM EST</p>
                        </div>
                    </div>
                </div>

                {/* Social Links */}
                <div className="pt-8">
                    <h3 className="font-bold text-slate-800 mb-4 uppercase text-xs tracking-widest">Follow Us</h3>
                    <div className="flex gap-4">
                        {settings.facebookUrl && (
                            <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200 transition-colors">
                                <Facebook className="w-5 h-5" />
                            </a>
                        )}
                        {settings.twitterUrl && (
                            <a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200 transition-colors">
                                <Twitter className="w-5 h-5" />
                            </a>
                        )}
                        {settings.linkedinUrl && (
                            <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200 transition-colors">
                                <Linkedin className="w-5 h-5" />
                            </a>
                        )}
                        {settings.instagramUrl && (
                            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200 transition-colors">
                                <Instagram className="w-5 h-5" />
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* Simple Contact Form (Placeholder UI) */}
            <div className="bg-white p-8 rounded-xl shadow-xl border border-slate-200/60">
                <h3 className="text-xl font-bold text-slate-800 mb-6">Send us a Message</h3>
                <form className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600 uppercase">First Name</label>
                            <input type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600 uppercase">Last Name</label>
                            <input type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Email Address</label>
                        <input type="email" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Subject</label>
                        <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                            <option>General Inquiry</option>
                            <option>Technical Support</option>
                            <option>Partnership</option>
                            <option>Other</option>
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Message</label>
                        <textarea rows={4} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20"></textarea>
                    </div>
                    <button 
                        type="button"
                        className="w-full py-3 text-white font-bold rounded-md transition-all shadow-lg shadow-blue-500/20 hover:scale-[1.02]"
                        style={{ backgroundColor: primaryColor }}
                    >
                        Send Message
                    </button>
                </form>
            </div>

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
