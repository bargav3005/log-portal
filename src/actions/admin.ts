'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function updateUserRole(userId: string, newRole: string) {
  const session = await getSession();
  if (!session || session.role !== 'Admin') throw new Error('Unauthorized');

  await prisma.user.update({
    where: { id: userId },
    data: { role: newRole }
  });

  await prisma.auditLog.create({
    data: {
      action: `Changed user role to ${newRole}`,
      entityType: 'User',
      entityId: userId,
      userId: session.userId,
    }
  });

  revalidatePath('/admin');
  return { success: true };
}

export async function deleteUser(userId: string) {
  const session = await getSession();
  if (!session || session.role !== 'Admin') throw new Error('Unauthorized');
  
  if (session.userId === userId) {
    throw new Error('Cannot delete yourself');
  }

  // Handle relations that do not have onDelete: Cascade or SetNull
  await prisma.task.updateMany({
    where: { assigneeId: userId },
    data: { assigneeId: null }
  });

  await prisma.user.updateMany({
    where: { managerId: userId },
    data: { managerId: null }
  });

  await prisma.announcement.deleteMany({
    where: { authorId: userId }
  });

  await prisma.auditLog.deleteMany({
    where: { userId: userId }
  });

  await prisma.user.delete({
    where: { id: userId }
  });

  await prisma.auditLog.create({
    data: {
      action: `Deleted user`,
      entityType: 'User',
      entityId: userId,
      userId: session.userId,
    }
  });

  revalidatePath('/admin');
  return { success: true };
}
