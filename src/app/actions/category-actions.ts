"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getCategories(journalId: string) {
  const categories = await prisma.category.findMany({
    where: { journalId },
    orderBy: { sortOrder: 'asc' },
    include: {
      parent: true,
      assignedEditors: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true
            }
          }
        }
      },
      _count: {
        select: {
          children: true,
          submissions: true
        }
      }
    }
  });
  return categories;
}

export async function createCategory(journalId: string, data: { 
  name: string, 
  path: string, 
  parentId?: string,
  description?: string,
  image?: string,
  sortBy?: string,
  editorIds?: string[]
}) {
  const category = await prisma.category.create({
    data: {
      journalId,
      name: data.name,
      path: data.path,
      parentId: data.parentId || null,
      description: data.description,
      image: data.image,
      sortBy: data.sortBy || "TITLE_ASC"
    }
  });

  // Create editor assignments
  if (data.editorIds && data.editorIds.length > 0) {
    await prisma.categoryEditor.createMany({
      data: data.editorIds.map(userId => ({
        categoryId: category.id,
        userId
      }))
    });
  }

  revalidatePath(`/dashboard/editor/settings`);
}

export async function updateCategory(id: string, data: { 
  name: string, 
  path: string, 
  parentId?: string,
  description?: string,
  image?: string,
  sortBy?: string,
  editorIds?: string[]
}) {
  await prisma.category.update({
    where: { id },
    data: {
      name: data.name,
      path: data.path,
      parentId: data.parentId || null,
      description: data.description,
      image: data.image,
      sortBy: data.sortBy
    }
  });

  // Update editor assignments
  if (data.editorIds !== undefined) {
    // Delete existing assignments
    await prisma.categoryEditor.deleteMany({
      where: { categoryId: id }
    });
    
    // Create new assignments
    if (data.editorIds.length > 0) {
      await prisma.categoryEditor.createMany({
        data: data.editorIds.map(userId => ({
          categoryId: id,
          userId
        }))
      });
    }
  }

  revalidatePath(`/dashboard/editor/settings`);
}

export async function deleteCategory(id: string) {
  // Check for dependent records if needed, or cascading delete via Prisma?
  // OJS usually prevents deletion if items are in it.
  // Minimal check:
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { children: true, submissions: true } } }
  });

  if (category && (category._count.children > 0 || category._count.submissions > 0)) {
     throw new Error("Cannot delete category with sub-categories or assigned submissions.");
  }

  await prisma.category.delete({
    where: { id }
  });

  revalidatePath(`/dashboard/editor/settings`);
}

export async function getCategoryEditors(journalId: string) {
  const users = await prisma.user.findMany({
    where: {
      roles: {
        some: {
          journalId,
          role: {
            in: ['EDITOR', 'JOURNAL_MANAGER']
          }
        }
      }
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      roles: {
        where: { journalId },
        select: { role: true }
      }
    },
    orderBy: { fullName: 'asc' }
  });
  return users;
}
