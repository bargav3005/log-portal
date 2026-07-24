'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function processPayroll(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  const userId = formData.get('userId') as string;
  const month = Number(formData.get('month'));
  const year = Number(formData.get('year'));
  const basicPay = Number(formData.get('basicPay') || 0);
  const allowances = Number(formData.get('allowances') || 0);
  const deductions = Number(formData.get('deductions') || 0);

  if (!userId || !month || !year || !basicPay) return { error: 'Missing fields' };

  // Formula: Net Pay = Basic + Allowances - Deductions
  const netPay = basicPay + allowances - deductions;

  await prisma.payroll.create({
    data: {
      userId,
      month,
      year,
      basicPay,
      allowances,
      deductions,
      netPay,
      status: 'Pending'
    }
  });

  revalidatePath('/reports');
  return { success: true };
}

export async function markPayrollPaid(id: string) {
  const session = await getSession();
  if (!session || (session.role !== 'Admin' && session.role !== 'Manager')) return { error: 'Unauthorized' };

  await prisma.payroll.update({
    where: { id },
    data: { status: 'Paid' }
  });

  revalidatePath('/reports');
  return { success: true };
}
