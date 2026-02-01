"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getNavigationItems } from "@/app/actions/website-actions";
import { getNavigationMenu } from "@/lib/navigation-utils";

export async function getSiteSettings() {
  const settings = await prisma.siteSetting.findMany();
  // Transform into a simple key-value object
  const settingsMap: Record<string, string> = {};
  settings.forEach(s => {
    settingsMap[s.key] = s.value;
  });

  // Fetch Navigation
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawNavItems = await getNavigationItems() as any[];
  const navigationItems = getNavigationMenu(rawNavItems, false);
  
  // Return defaults if keys are missing
  return {
    siteTitle: settingsMap["siteTitle"] || "SciForce Open Journal Systems",
    siteDescription: settingsMap["siteDescription"] || "Academic Journal Registry & Archives",
    homepageContent: settingsMap["homepageContent"] || "Welcome to our journal platform.",
    contactEmail: settingsMap["contactEmail"] || "",
    
    // Branding
    logoUrl: settingsMap["logoUrl"] || "",
    faviconUrl: settingsMap["faviconUrl"] || "",
    footerContent: settingsMap["footerContent"] || "",
    copyrightText: settingsMap["copyrightText"] || `© ${new Date().getFullYear()} SciForce`,
    
    // Theme
    primaryColor: settingsMap["primaryColor"] || "#007ab2",
    secondaryColor: settingsMap["secondaryColor"] || "#005a8e",
    headingFont: settingsMap["headingFont"] || "Inter",
    bodyFont: settingsMap["bodyFont"] || "Inter",

    // Hero
    heroTitle: settingsMap["heroTitle"] || "Advancing Knowledge Through Open Access Publishing",
    heroDescription: settingsMap["heroDescription"] || "Welcome to the SciForce Journal Registry. We host high-quality, peer-reviewed academic journals across diverse disciplines.",
    showHeroSection: settingsMap["showHeroSection"] !== "false", // Default true
    
    // Social / Contact
    contactAddress: settingsMap["contactAddress"] || "",
    twitterUrl: settingsMap["twitterUrl"] || "",
    facebookUrl: settingsMap["facebookUrl"] || "",
    linkedinUrl: settingsMap["linkedinUrl"] || "",
    instagramUrl: settingsMap["instagramUrl"] || "",

    // Navigation (Enhanced)
    navigationItems,
    footerLinks: [
      { label: "About", url: "/about" },
      { label: "Contact", url: "/contact" }
    ]
  };
}

export async function updateSiteSettings(formData: FormData) {
    const keys = [
        "siteTitle", 
        "siteDescription", 
        "homepageContent",
        "contactEmail", 
        
        "logoUrl",
        "faviconUrl",
        "footerContent",
        "copyrightText",

        "primaryColor",
        "secondaryColor",
        "headingFont",
        "bodyFont",

        "heroTitle",
        "heroDescription",
        "showHeroSection",

        "contactAddress",
        "twitterUrl",
        "facebookUrl",
        "linkedinUrl",
        "instagramUrl"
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
