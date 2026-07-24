'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

export async function createEmployee(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) {
    return { error: 'Unauthorized' };
  }

  const username = formData.get('username') as string;
  const department = formData.get('department') as string;
  const managerId = formData.get('managerId') as string;
  const role = formData.get('role') as string;
  const password = formData.get('password') as string;

  if (!username || !password) return { error: 'Username and password required' };

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        username,
        passwordHash,
        department,
        managerId: managerId || null,
        role: role || 'Employee',
      }
    });

    revalidatePath('/employees');
    return { success: true };
  } catch (e: any) {
    if (e.code === 'P2002') return { error: 'Username already taken' };
    return { error: 'Failed to create employee' };
  }
}

export async function updateEmployee(id: string, formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) {
    return { error: 'Unauthorized' };
  }

  const department = formData.get('department') as string;
  const managerId = formData.get('managerId') as string;
  const employmentStatus = formData.get('employmentStatus') as string;

  try {
    await prisma.user.update({
      where: { id },
      data: {
        department,
        managerId: managerId || null,
        employmentStatus,
      }
    });
    revalidatePath('/employees');
    return { success: true };
  } catch (e) {
    return { error: 'Failed to update' };
  }
}

export async function createIntern(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) {
    return { error: 'Unauthorized' };
  }

  const username = formData.get('username') as string;
  const department = formData.get('department') as string;
  const mentorId = formData.get('mentorId') as string;
  const password = formData.get('password') as string;
  const startDate = formData.get('startDate') as string;
  const endDate = formData.get('endDate') as string;

  if (!username || !password) return { error: 'Username and password required' };

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        username,
        passwordHash,
        department,
        managerId: mentorId || null,
        role: 'Intern',
        internshipStart: startDate ? new Date(startDate) : null,
        internshipEnd: endDate ? new Date(endDate) : null,
      }
    });

    revalidatePath('/interns');
    return { success: true };
  } catch (e: any) {
    if (e.code === 'P2002') return { error: 'Username already taken' };
    return { error: 'Failed to create intern' };
  }
}

export async function generateInternCertificate(id: string) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  await prisma.user.update({
    where: { id },
    data: { certificateGenerated: true }
  });
  
  revalidatePath('/interns');
  return { success: true };
}
