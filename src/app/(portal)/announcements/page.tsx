import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AnnouncementPageClient from './AnnouncementPageClient';

export default async function AnnouncementsPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const announcements = await prisma.announcement.findMany({
    include: { author: { select: { username: true } } },
    orderBy: { date: 'desc' }
  });

  return (
    <AnnouncementPageClient 
      announcements={announcements} 
      currentUserRole={session.role}
    />
  );
}
