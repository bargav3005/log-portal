import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import RecruitmentPageClient from './RecruitmentPageClient';

export default async function RecruitmentPage() {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) {
    redirect('/dashboard');
  }

  const jobOpenings = await prisma.jobOpening.findMany({
    orderBy: { createdAt: 'desc' }
  });

  const candidates = await prisma.candidate.findMany({
    include: { jobOpening: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <RecruitmentPageClient 
      jobOpenings={jobOpenings} 
      candidates={candidates}
      currentUserRole={session.role}
    />
  );
}
