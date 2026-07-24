'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function createAnnouncement(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const type = formData.get('type') as string;
  const dateStr = formData.get('date') as string;

  await prisma.announcement.create({
    data: {
      title,
      content,
      type,
      date: dateStr ? new Date(dateStr) : new Date(),
      authorId: session.userId
    }
  });

  revalidatePath('/announcements');
  return { success: true };
}

export async function deleteAnnouncement(id: string) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  await prisma.announcement.delete({ where: { id } });

  revalidatePath('/announcements');
  return { success: true };
}
