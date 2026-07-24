import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import ReportsPageClient from './ReportsPageClient';

export default async function ReportsPage() {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) {
    redirect('/dashboard');
  }

  const payrolls = await prisma.payroll.findMany({
    include: { user: { select: { username: true } } },
    orderBy: [{ year: 'desc' }, { month: 'desc' }]
  });

  const users = await prisma.user.findMany({
    where: { role: { in: ['Employee', 'Intern', 'Manager'] } },
    select: { id: true, username: true, role: true }
  });

  // Calculate stats
  const totalUsers = await prisma.user.count();
  const completedTasks = await prisma.task.count({ where: { status: 'DONE' } });
  const totalProjects = await prisma.project.count();
  const ytdPayrollObj = await prisma.payroll.aggregate({
    _sum: { netPay: true },
    where: { status: 'Paid', year: new Date().getFullYear() }
  });

  const stats = {
    totalUsers,
    completedTasks,
    totalProjects,
    ytdPayroll: ytdPayrollObj._sum.netPay || 0
  };

  return (
    <ReportsPageClient 
      payrolls={payrolls} 
      users={users}
      stats={stats}
    />
  );
}
