"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getPayments(journalId: string) {
  return await prisma.payment.findMany({
    where: { journalId },
    include: { user: true },
    orderBy: { createdAt: 'desc' }
  });
}

export async function createPayment(journalId: string, userId: string, data: {
    amount: number,
    type: 'SUBMISSION_FEE' | 'PUBLICATION_FEE',
    description: string,
    gateway: 'MANUAL' | 'PAYPAL' | 'STRIPE'
}) {
    await prisma.payment.create({
        data: {
            journalId,
            userId,
            amount: data.amount,
            type: data.type,
            description: data.description,
            gateway: data.gateway,
            status: data.gateway === 'MANUAL' ? 'PENDING' : 'PENDING' // Typically starts pending
        }
    });
    revalidatePath(`/dashboard/editor/distribution/payments`);
}

export async function markPaymentPaid(paymentId: string) {
    await prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'PAID' }
    });
    revalidatePath(`/dashboard/editor/distribution/payments`);
}
