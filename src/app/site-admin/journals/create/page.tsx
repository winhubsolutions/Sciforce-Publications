"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { createJournal } from '@/app/actions/site-admin-actions';

export default function CreateJournalPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const data = {
        name: formData.get('name') as string,
        subdomain: formData.get('subdomain') as string,
        initials: formData.get('initials') as string,
        description: formData.get('description') as string,
    };
    
    // Basic client-side validation for subdomain
    if (!/^[a-z0-9-]+$/.test(data.subdomain)) {
        alert("Subdomain must contain only lowercase letters, numbers, and hyphens.");
        setIsSubmitting(false);
        return;
    }

    try {
        const result = await createJournal(data);
        if (result.success) {
            router.push('/site-admin/journals');
            router.refresh();
        } else {
            alert(result.error);
        }
    } catch {
        alert("An unexpected error occurred.");
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
       <div className="mb-6">
          <Link href="/site-admin/journals" className="text-slate-500 hover:text-[#007ab2] text-sm flex items-center gap-1 mb-2">
             <ArrowLeft className="w-4 h-4" /> Back to Journals
          </Link>
          <h2 className="text-2xl font-bold text-slate-800">Create New Journal</h2>
       </div>

       <div className="bg-white border border-slate-200 shadow-b-sm rounded-sm p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <label className="block col-span-2">
                        <span className="text-sm font-bold text-slate-700 block mb-1">Journal Title <span className="text-red-600">*</span></span>
                        <input name="name" required type="text" className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" placeholder="e.g. Journal of Applied Sciences" />
                    </label>

                    <label className="block">
                        <span className="text-sm font-bold text-slate-700 block mb-1">Subdomain <span className="text-red-600">*</span></span>
                        <div className="flex items-center">
                            <input name="subdomain" required type="text" className="flex-1 border border-slate-300 px-3 py-2 text-sm rounded-l-sm focus:border-blue-500 outline-none" placeholder="jas" />
                            <span className="bg-slate-100 border border-l-0 border-slate-300 text-slate-500 text-sm px-3 py-2 rounded-r-sm">.yourdomain.com</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Only lowercase letters and hyphens.</p>
                    </label>

                    <label className="block">
                        <span className="text-sm font-bold text-slate-700 block mb-1">Journal Initials</span>
                        <input name="initials" type="text" className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" placeholder="JAS" />
                    </label>
                </div>

                <label className="block">
                    <span className="text-sm font-bold text-slate-700 block mb-1">Description</span>
                    <textarea name="description" rows={3} className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" placeholder="Brief focus and scope..."></textarea>
                </label>

                <div className="border-t border-slate-100 pt-6 flex justify-end gap-3">
                    <Link href="/site-admin/journals" className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-sm">
                        Cancel
                    </Link>
                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="bg-[#007ab2] text-white px-5 py-2 rounded-sm font-bold flex items-center gap-2 hover:bg-[#006a9b] transition-colors disabled:opacity-70"
                    >
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Create Journal
                    </button>
                </div>

            </form>
       </div>
    </div>
  );
}
