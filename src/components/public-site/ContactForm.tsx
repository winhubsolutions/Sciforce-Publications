
"use client";

import { useState } from "react";
import { submitContactForm } from "@/app/actions/email-actions";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";

interface ContactFormProps {
  primaryColor: string;
}

export default function ContactForm({ primaryColor }: ContactFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await submitContactForm(formData);

    if (result.success) {
      setStatus("success");
      (e.target as HTMLFormElement).reset();
    } else {
      setStatus("error");
      setError(result.error || "Something went wrong.");
    }
  }

  if (status === "success") {
    return (
      <div className="bg-white p-12 rounded-xl shadow-xl border border-emerald-100 text-center space-y-4 animate-in fade-in zoom-in duration-300">
        <div className="inline-flex p-4 bg-emerald-50 rounded-full text-emerald-500 mb-2">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h3 className="text-2xl font-bold text-slate-800">Message Sent!</h3>
        <p className="text-slate-600 max-w-sm mx-auto">
          Thank you for reaching out. We have received your message and will get back to you as soon as possible.
        </p>
        <button 
          onClick={() => setStatus("idle")}
          className="mt-6 px-8 py-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow-xl border border-slate-200/60 relative overflow-hidden">
      {status === "loading" && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
             <div className="w-8 h-8 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin" style={{ borderTopColor: primaryColor }}></div>
             <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sending...</span>
          </div>
        </div>
      )}

      <h3 className="text-xl font-bold text-slate-800 mb-6">Send us a Message</h3>
      
      {status === "error" && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg text-red-600 flex items-center gap-3 text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 uppercase">First Name</label>
            <input 
              name="firstName"
              type="text" 
              required
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 uppercase">Last Name</label>
            <input 
              name="lastName"
              type="text" 
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-600 uppercase">Email Address</label>
          <input 
            name="email"
            type="email" 
            required
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-600 uppercase">Subject</label>
          <select 
            name="subject"
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option>General Inquiry</option>
            <option>Technical Support</option>
            <option>Partnership</option>
            <option>Other</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-600 uppercase">Message</label>
          <textarea 
            name="message"
            rows={4} 
            required
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          ></textarea>
        </div>
        <button 
          type="submit"
          className="w-full py-3 text-white font-bold rounded-md transition-all shadow-lg shadow-blue-500/20 hover:scale-[1.02] flex items-center justify-center gap-2"
          style={{ backgroundColor: primaryColor }}
        >
          <Send className="w-4 h-4" />
          Send Message
        </button>
      </form>
    </div>
  );
}
