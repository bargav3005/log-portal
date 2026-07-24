'use server';

import { prisma } from '@/lib/prisma';
import { createSession, logout } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function loginAction(formData: FormData) {
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;

  if (!username || !password) {
    return { error: 'Username and password are required' };
  }

  const user = await prisma.user.findUnique({ where: { username } });

  if (!user || !user.passwordHash) {
    return { error: 'Invalid credentials' };
  }
  
  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) return { error: 'Invalid credentials' };

  await createSession({ id: user.id, username: user.username, role: user.role });
  
  return { success: true, role: user.role };
}

export async function registerAction(formData: FormData) {
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;

  if (!username || !password || username.length < 3 || password.length < 6) {
    return { error: 'Valid username (min 3 chars) and password (min 6 chars) are required' };
  }

  const existingUser = await prisma.user.findUnique({ where: { username } });
  if (existingUser) {
    return { error: 'Username already taken' };
  }

  // Check if any users exist to determine if this should be an Admin
  const userCount = await prisma.user.count();
  const role = userCount === 0 ? 'Admin' : 'User';

  const passwordHash = await bcrypt.hash(password, 10);
  
  const user = await prisma.user.create({
    data: { username, passwordHash, role },
  });

  await createSession({ id: user.id, username: user.username, role: user.role });
  
  return { success: true, role: user.role };
}

export async function logoutAction() {
  await logout();
}
