"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateTwoFactorSecret, generateTwoFactorQRCode, verifyTwoFactorToken, generateBackupCodes } from "@/lib/two-factor";
import { revalidatePath } from "next/cache";

export async function setupTwoFactor() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const secret = generateTwoFactorSecret();
  const qrCodeUrl = await generateTwoFactorQRCode(user.email, secret);

  // We don't save the secret to the user yet. We return it so the user can verify it first.
  // Actually, some people save it as "pending". For simplicity, we'll return it and the client will send it back for verification.
  return { secret, qrCodeUrl };
}

export async function enableTwoFactor(secret: string, code: string) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const isValid = await verifyTwoFactorToken(code, secret);
  if (!isValid) {
    return { success: false, error: "Invalid verification code" };
  }

  const backupCodes = generateBackupCodes();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      twoFactorEnabled: true,
      twoFactorSecret: secret,
      twoFactorBackupCodes: JSON.stringify(backupCodes),
    },
  });

  revalidatePath("/dashboard/profile");
  return { success: true, backupCodes };
}

export async function disableTwoFactor(code: string) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  if (!user.twoFactorSecret) {
    throw new Error("2FA not enabled");
  }

  const isValid = await verifyTwoFactorToken(code, user.twoFactorSecret);
  if (!isValid) {
    return { success: false, error: "Invalid verification code" };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorBackupCodes: null,
    },
  });

  revalidatePath("/dashboard/profile");
  return { success: true };
}

export async function verifyLogin2FA(userId: string, code: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { twoFactorEnabled: true, twoFactorSecret: true, twoFactorBackupCodes: true }
  });

  if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return { success: false, error: "2FA not enabled for this user" };
  }

  const isValid = await verifyTwoFactorToken(code, user.twoFactorSecret);
  if (isValid) {
    return { success: true };
  }

  // Check backup codes
  if (user.twoFactorBackupCodes) {
    const backupCodes = JSON.parse(user.twoFactorBackupCodes) as string[];
    const codeIndex = backupCodes.indexOf(code.toUpperCase());
    if (codeIndex !== -1) {
      // Remove used backup code
      backupCodes.splice(codeIndex, 1);
      await prisma.user.update({
        where: { id: userId },
        data: { twoFactorBackupCodes: JSON.stringify(backupCodes) }
      });
      return { success: true };
    }
  }

  return { success: false, error: "Invalid code" };
}

export async function updateProfile(data: {
  fullName: string;
  affiliation?: string;
  country?: string;
}) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      fullName: data.fullName,
      affiliation: data.affiliation,
      country: data.country
    }
  });

  revalidatePath("/dashboard/profile");
  return { success: true };
}

