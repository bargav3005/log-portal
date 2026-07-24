'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function checkIn() {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existing = await prisma.attendance.findFirst({
    where: { userId: session.userId, date: { gte: today } }
  });

  if (existing) return { error: 'Already checked in today' };

  // Assume late if checking in after 10:00 AM
  const now = new Date();
  const isLate = now.getHours() >= 10;

  await prisma.attendance.create({
    data: {
      userId: session.userId,
      checkIn: now,
      status: isLate ? 'Late' : 'Present'
    }
  });

  revalidatePath('/attendance');
  return { success: true };
}

export async function checkOut() {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existing = await prisma.attendance.findFirst({
    where: { userId: session.userId, date: { gte: today } }
  });

  if (!existing || existing.checkOut) return { error: 'Cannot check out' };

  await prisma.attendance.update({
    where: { id: existing.id },
    data: { checkOut: new Date() }
  });

  revalidatePath('/attendance');
  return { success: true };
}

export async function applyLeave(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  const startDate = formData.get('startDate') as string;
  const endDate = formData.get('endDate') as string;
  const reason = formData.get('reason') as string;

  if (!startDate || !endDate || !reason) return { error: 'Missing fields' };

  await prisma.leaveRequest.create({
    data: {
      userId: session.userId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      reason
    }
  });

  revalidatePath('/attendance');
  return { success: true };
}

export async function updateLeaveStatus(id: string, status: string) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  await prisma.leaveRequest.update({
    where: { id },
    data: { status }
  });

  revalidatePath('/attendance');
  return { success: true };
}
