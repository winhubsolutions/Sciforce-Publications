import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getJournalBySubdomain } from "@/lib/journal";
import { Role } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      email, 
      password, 
      firstName, 
      lastName, 
      affiliation, 
      country, 
      roles, // Array of strings: 'AUTHOR', 'REVIEWER', 'READER'
      subdomain 
    } = body;

    // 1. Basic Validation
    if (!email || !password || !firstName || !lastName || !subdomain) {
        return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 2. Find Journal
    const journal = await getJournalBySubdomain(subdomain);
    if (!journal) {
        return NextResponse.json({ error: "Journal not found" }, { status: 404 });
    }

    // 3. Check for existing user
    const existingUser = await prisma.user.findUnique({
        where: { email }
    });

    if (existingUser) {
        return NextResponse.json({ error: "User with this email already exists. Please login instead." }, { status: 409 });
    }

    // 4. Hash Password
    const passwordHash = await bcrypt.hash(password, 10);

    // 5. Create User
    const fullName = `${firstName} ${lastName}`.trim();
    
    // 6. Determine Roles
    // Default roles if none provided, though UI should provide them
    const selectedRoles: Role[] = [];
    if (roles && Array.isArray(roles)) {
        if (roles.includes('AUTHOR')) selectedRoles.push(Role.AUTHOR);
        if (roles.includes('REVIEWER')) selectedRoles.push(Role.REVIEWER);
        if (roles.includes('READER')) selectedRoles.push(Role.READER);
    }
    // Always give reader role minimum? Or rely on user selection.
    if (selectedRoles.length === 0) selectedRoles.push(Role.READER);

    // Transaction to create user and assign roles
    const newUser = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
            data: {
                email,
                passwordHash,
                fullName,
                affiliation,
                country,
                // isSiteAdmin is false by default
            }
        });

        // Create role assignments
        for (const role of selectedRoles) {
            await tx.userJournalRole.create({
                data: {
                    userId: user.id,
                    journalId: journal.id,
                    role: role
                }
            });
        }

        return user;
    });

    return NextResponse.json({ 
        message: "Registration successful", 
        userId: newUser.id,
        email: newUser.email 
    }, { status: 201 });

  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
