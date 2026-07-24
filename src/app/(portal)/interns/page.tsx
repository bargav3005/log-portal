import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import InternPageClient from './InternPageClient';

export default async function InternsPage() {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager' && session.role !== 'Employee')) {
    redirect('/dashboard');
  }

  const interns = await prisma.user.findMany({
    where: { role: 'Intern' },
    include: { manager: true },
    orderBy: { createdAt: 'desc' }
  });

  const mentors = await prisma.user.findMany({
    where: { role: { in: ['Admin', 'Manager', 'Employee'] } },
    select: { id: true, username: true }
  });

  return (
    <InternPageClient 
      interns={interns} 
      mentors={mentors} 
      currentUserRole={session.role} 
    />
  );
}
