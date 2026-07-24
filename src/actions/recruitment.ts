'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function createJobOpening(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  const title = formData.get('title') as string;
  const department = formData.get('department') as string;
  const description = formData.get('description') as string;

  await prisma.jobOpening.create({
    data: { title, department, description }
  });

  revalidatePath('/recruitment');
  return { success: true };
}

export async function updateJobStatus(id: string, status: string) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  await prisma.jobOpening.update({
    where: { id },
    data: { status }
  });

  revalidatePath('/recruitment');
  return { success: true };
}

export async function createCandidate(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const jobOpeningId = formData.get('jobOpeningId') as string;

  await prisma.candidate.create({
    data: { name, email, jobOpeningId }
  });

  revalidatePath('/recruitment');
  return { success: true };
}

export async function updateCandidate(id: string, formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  const status = formData.get('status') as string;
  const interviewDate = formData.get('interviewDate') as string;

  await prisma.candidate.update({
    where: { id },
    data: { 
      status,
      interviewDate: interviewDate ? new Date(interviewDate) : null
    }
  });

  revalidatePath('/recruitment');
  return { success: true };
}
