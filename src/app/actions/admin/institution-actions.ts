"use server";

import prisma from "@/lib/prisma";
import { ensureAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getGlobalInstitutions() {
  await ensureAdmin();
  
  const subscriptions = await prisma.subscription.findMany({
    where: {
      type: "INSTITUTIONAL"
    },
    include: {
      journal: {
        select: {
          name: true,
          subdomain: true
        }
      },
      user: {
        select: {
          fullName: true,
          email: true
        }
      }
    },
    orderBy: {
      startDate: "desc"
    }
  });

  return subscriptions.map(sub => ({
    id: sub.id,
    journalName: sub.journal.name,
    journalSubdomain: sub.journal.subdomain,
    userName: sub.user?.fullName || "N/A",
    userEmail: sub.user?.email || "N/A",
    status: sub.status,
    startDate: sub.startDate,
    endDate: sub.endDate,
    details: (sub.institutionalDetails as any) || { name: "Unknown", ipRanges: [] }
  }));
}

export async function deleteInstitution(id: string) {
  await ensureAdmin();
  await prisma.subscription.delete({
    where: { id }
  });
  revalidatePath("/site-admin/institutions");
  return { success: true };
}

export async function updateInstitutionDetails(id: string, details: any) {
  await ensureAdmin();
  await prisma.subscription.update({
    where: { id },
    data: {
      institutionalDetails: details
    }
  });
  revalidatePath("/site-admin/institutions");
  return { success: true };
}
