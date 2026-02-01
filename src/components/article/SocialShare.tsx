"use client";

import { Twitter, Linkedin, Facebook, Mail, Link as LinkIcon } from "lucide-react";
import { useState } from "react";

interface SocialShareProps {
  url: string;
  title: string;
  primaryColor?: string;
}

export default function SocialShare({ url, title, primaryColor = "#007ab2" }: SocialShareProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    {
      label: "Twitter / X",
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      color: "bg-black text-white hover:bg-slate-800"
    },
    {
      label: "LinkedIn",
      icon: Linkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      color: "bg-[#0077b5] text-white hover:bg-[#006097]"
    },
    {
      label: "Facebook",
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      color: "bg-[#1877f2] text-white hover:bg-[#0c63d4]"
    },
    {
      label: "Email",
      icon: Mail,
      href: `mailto:?subject=${encodedTitle}&body=Check out this article: ${encodedUrl}`,
      color: "bg-slate-600 text-white hover:bg-slate-700"
    }
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <h3 
        className="font-bold text-[#333] uppercase text-xs tracking-wider border-b pb-2"
        style={{ borderColor: primaryColor }}
      >
        Share
      </h3>
      <div className="grid grid-cols-5 gap-2">
        {links.map((link) => (
           <a 
             key={link.label}
             href={link.href}
             target="_blank"
             rel="noopener noreferrer"
             className={`flex items-center justify-center p-2 rounded-sm transition-colors ${link.color}`}
             title={`Share on ${link.label}`}
           >
             <link.icon className="w-4 h-4" />
           </a>
        ))}
        <button
           onClick={handleCopy}
           className="flex items-center justify-center p-2 rounded-sm bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors relative"
           title="Copy Link"
        >
           <LinkIcon className="w-4 h-4" />
           {copied && (
             <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] py-1 px-2 rounded shadow-lg whitespace-nowrap">
               Copied!
             </span>
           )}
        </button>
      </div>
    </div>
  );
}
