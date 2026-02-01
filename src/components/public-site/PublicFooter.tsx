import Link from "next/link";

interface PublicFooterProps {
  siteTitle: string;
  content?: string | null;
  links?: { label: string; url: string }[];
}

export default function PublicFooter({ siteTitle, content }: PublicFooterProps) {
  return (
    <footer className="bg-[#1a2b3c] text-slate-400 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 border-b border-slate-700 pb-12 mb-8">
             <div className="col-span-1 md:col-span-1">
                <span className="text-white font-serif font-bold text-lg block mb-4">{siteTitle}</span>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                   {content ? (
                       <span dangerouslySetInnerHTML={{ __html: content.substring(0, 150) + (content.length > 150 ? '...' : '') }} />
                   ) : (
                       "Platform for open access journal publishing."
                   )}
                </p>
             </div>
             
             {/* Dynamic Footer Links Placeholder - could range over categories */}
             <div>
                <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Platform</h4>
                <ul className="space-y-3 text-sm">
                   <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
                   <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                </ul>
             </div>
             
             <div>
                <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Support</h4>
                <ul className="space-y-3 text-sm">
                   <li><Link href="/login" className="hover:text-white transition-colors">Login</Link></li>
                   <li><Link href="/register" className="hover:text-white transition-colors">Register</Link></li>
                </ul>
             </div>
             
             <div>
                <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-6">Links</h4>
                 <ul className="space-y-3 text-sm">
                   <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                   <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                   <li><Link href="/site-admin" className="hover:text-white transition-colors">Administration</Link></li>
                </ul>
             </div>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium">
             <p>&copy; {new Date().getFullYear()} {siteTitle}. Powered by Open Journal Systems.</p>
             <div className="flex gap-4">
                <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
                <Link href="#" className="hover:text-white transition-colors">Terms</Link>
             </div>
          </div>
        </div>
      </footer>
  );
}
