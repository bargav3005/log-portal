import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AttendancePageClient from './AttendancePageClient';

export default async function AttendancePage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isManagerOrAdmin = session.role === 'Admin' || session.role === 'Manager';

  // Fetch today's check-in for the current user
  const todayRecord = await prisma.attendance.findFirst({
    where: { userId: session.userId, date: { gte: today } }
  });

  // If Admin/Manager, see all attendance history and leave requests. Else, just theirs.
  const attendanceHistory = await prisma.attendance.findMany({
    where: isManagerOrAdmin ? {} : { userId: session.userId },
    include: { user: { select: { username: true } } },
    orderBy: { date: 'desc' },
    take: 50
  });

  const leaveRequests = await prisma.leaveRequest.findMany({
    where: isManagerOrAdmin ? {} : { userId: session.userId },
    include: { user: { select: { username: true } } },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <AttendancePageClient 
      attendanceHistory={attendanceHistory}
      leaveRequests={leaveRequests}
      todayRecord={todayRecord}
      currentUserRole={session.role}
    />
  );
}
