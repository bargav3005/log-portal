import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import EmployeePageClient from './EmployeePageClient';

export default async function EmployeesPage() {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager' && session.role !== 'Employee')) {
    redirect('/dashboard');
  }

  const employees = await prisma.user.findMany({
    where: { role: { in: ['Admin', 'Manager', 'Employee'] } },
    include: { manager: true },
    orderBy: { createdAt: 'desc' }
  });

  const managers = employees.filter(e => e.role === 'Admin' || e.role === 'Manager');

  return (
    <EmployeePageClient 
      employees={employees} 
      managers={managers} 
      currentUserRole={session.role} 
    />
  );
}
