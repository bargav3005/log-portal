'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function createProject(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const deadline = formData.get('deadline') as string;
  const completionPercent = Number(formData.get('completionPercent') || 0);

  if (!name) return { error: 'Project name is required' };

  await prisma.project.create({
    data: {
      name,
      description,
      deadline: deadline ? new Date(deadline) : null,
      completionPercent
    }
  });

  revalidatePath('/projects');
  return { success: true };
}

export async function updateProject(id: string, formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  const completionPercent = Number(formData.get('completionPercent') || 0);

  await prisma.project.update({
    where: { id },
    data: { completionPercent }
  });

  revalidatePath('/projects');
  return { success: true };
}

export async function deleteProject(id: string) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  await prisma.project.delete({ where: { id } });

  revalidatePath('/projects');
  return { success: true };
}
