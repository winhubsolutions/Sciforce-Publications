"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createSubscription(data: any) {
  const { journalId, userId, type, durationMonths, institutionalDetails } = data;
  
  const startDate = new Date();
  let endDate = null;
  
  if (durationMonths && durationMonths > 0) {
    endDate = new Date();
    endDate.setMonth(endDate.getMonth() + durationMonths);
  }

  const subscription = await prisma.subscription.create({
    data: {
      journalId,
      userId: userId || null,
      type,
      status: "ACTIVE",
      startDate,
      endDate,
      institutionalDetails: institutionalDetails || {}
    }
  });

  revalidatePath("/[subdomain]/dashboard/editor/subscriptions", "page");
  return subscription;
}

export async function deleteSubscription(id: string) {
  await prisma.subscription.delete({
    where: { id }
  });
  revalidatePath("/[subdomain]/dashboard/editor/subscriptions", "page");
}
