"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getSiteSettings() {
  const settings = await prisma.siteSetting.findMany();
  // Transform into a simple key-value object
  const settingsMap: Record<string, string> = {};
  settings.forEach(s => {
    settingsMap[s.key] = s.value;
  });
  
  // Return defaults if keys are missing
  return {
    siteTitle: settingsMap["siteTitle"] || "SciForce Open Journal Systems",
    siteDescription: settingsMap["siteDescription"] || "Academic Journal Registry & Archives",
    homepageContent: settingsMap["homepageContent"] || "Welcome to our journal platform.",
    contactEmail: settingsMap["contactEmail"] || "",
    primaryColor: settingsMap["primaryColor"] || "#007ab2",
    heroTitle: settingsMap["heroTitle"] || "Advancing Knowledge Through Open Access Publishing",
    heroDescription: settingsMap["heroDescription"] || "Welcome to the SciForce Journal Registry. We host high-quality, peer-reviewed academic journals across diverse disciplines.",
    showHeroSection: settingsMap["showHeroSection"] !== "false", // Default true
    navigationItems: settingsMap["navigationItems"] ? JSON.parse(settingsMap["navigationItems"]) : [
        { label: "Login", url: "/login" },
        { label: "Register", url: "/register" }
    ],
    footerLinks: settingsMap["footerLinks"] ? JSON.parse(settingsMap["footerLinks"]) : []
  };
}

export async function updateSiteSettings(formData: FormData) {
    const keys = [
        "siteTitle", 
        "siteDescription", 
        "contactEmail", 
        "primaryColor",
        "heroTitle",
        "heroDescription",
        "showHeroSection"
    ];

    for (const key of keys) {
        if (formData.has(key)) {
            const value = formData.get(key) as string;
            await prisma.siteSetting.upsert({
                where: { key },
                create: { key, value },
                update: { value }
            });
        }
    }

    revalidatePath("/");
    revalidatePath("/site-admin/settings");
}
