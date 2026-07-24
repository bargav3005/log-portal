'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { emitter } from '@/lib/emitter';
import { revalidatePath } from 'next/cache';

export async function createTask(formData: FormData) {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');

  const title = formData.get('title') as string;
  const description = formData.get('description') as string || null;
  const projectId = formData.get('projectId') as string;
  const assigneeId = formData.get('assigneeId') as string || null;

  if (!title || !projectId) throw new Error('Missing required fields');

  const task = await prisma.task.create({
    data: {
      title,
      description,
      projectId,
      assigneeId,
    },
    include: { assignee: true }
  });

  await prisma.auditLog.create({
    data: {
      action: 'Created Task',
      entityType: 'Task',
      entityId: task.id,
      userId: session.userId,
    }
  });

  emitter.emit('notification', {
    type: 'TASK_CREATED',
    message: `New task "${task.title}" created by ${session.username}`,
    taskId: task.id,
  });

  revalidatePath('/workspace');
  revalidatePath('/dashboard');
}

export async function updateTaskStatus(taskId: string, newStatus: string) {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');

  const task = await prisma.task.update({
    where: { id: taskId },
    data: { status: newStatus },
  });

  await prisma.auditLog.create({
    data: {
      action: `Moved Task to ${newStatus}`,
      entityType: 'Task',
      entityId: task.id,
      userId: session.userId,
    }
  });

  emitter.emit('notification', {
    type: 'TASK_MOVED',
    message: `Task "${task.title}" moved to ${newStatus} by ${session.username}`,
    taskId: task.id,
  });

  revalidatePath('/workspace');
  revalidatePath('/dashboard');
  return { success: true };
}

export async function updateTaskDeadline(taskId: string, deadline: string | null) {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');

  await prisma.task.update({
    where: { id: taskId },
    data: { deadline: deadline ? new Date(deadline) : null },
  });

  revalidatePath('/workspace');
  return { success: true };
}

export async function addSubtask(taskId: string, title: string) {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');

  await prisma.subtask.create({
    data: {
      title,
      taskId,
    },
  });

  revalidatePath('/workspace');
  return { success: true };
}

export async function toggleSubtask(subtaskId: string, isCompleted: boolean) {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');

  await prisma.subtask.update({
    where: { id: subtaskId },
    data: { isCompleted },
  });

  revalidatePath('/workspace');
  return { success: true };
}

export async function deleteSubtask(subtaskId: string) {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');

  await prisma.subtask.delete({
    where: { id: subtaskId },
  });

  revalidatePath('/workspace');
  return { success: true };
}

export async function addComment(taskId: string, text: string) {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');

  await prisma.comment.create({
    data: {
      text,
      taskId,
      userId: session.userId,
    },
  });

  revalidatePath('/workspace');
  return { success: true };
}
