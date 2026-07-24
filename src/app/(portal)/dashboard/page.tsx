import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Users, UserPlus, Briefcase, CalendarCheck, FileQuestion, CheckSquare, Megaphone, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalEmployees,
    totalInterns,
    activeProjects,
    attendanceToday,
    pendingLeaves,
    upcomingTasks,
    recentAnnouncements,
    payrollSummary
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'Employee', employmentStatus: 'Active' } }),
    prisma.user.count({ where: { role: 'Intern', employmentStatus: 'Active' } }),
    prisma.project.count({ where: { completionPercent: { lt: 100 } } }),
    prisma.attendance.count({ where: { date: { gte: today } } }),
    prisma.leaveRequest.count({ where: { status: 'Pending' } }),
    prisma.task.findMany({ 
      where: { assigneeId: session.userId, status: { not: 'DONE' } },
      orderBy: { deadline: 'asc' },
      take: 4
    }),
    prisma.announcement.findMany({
      orderBy: { date: 'desc' },
      take: 3
    }),
    prisma.payroll.aggregate({
      _sum: { netPay: true },
      where: { month: new Date().getMonth() + 1, year: new Date().getFullYear() }
    })
  ]);

  const cards = [
    { title: 'Total Employees', value: totalEmployees, icon: <Users size={24} color="var(--primary-accent)" /> },
    { title: 'Total Interns', value: totalInterns, icon: <UserPlus size={24} color="var(--primary-accent)" /> },
    { title: 'Active Projects', value: activeProjects, icon: <Briefcase size={24} color="var(--gold-accent)" /> },
    { title: 'Attendance Today', value: attendanceToday, icon: <CalendarCheck size={24} color="var(--secondary-accent)" /> },
    { title: 'Pending Leaves', value: pendingLeaves, icon: <FileQuestion size={24} color="#ef4444" /> },
    { title: 'Monthly Payroll', value: `$${payrollSummary._sum.netPay?.toLocaleString() || '0'}`, icon: <DollarSign size={24} color="var(--primary-accent)" /> },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 className="heading-1">Dashboard Overview</h1>
        <p className="text-body">Welcome back! Here is a summary of the portal's activities today.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        {cards.map((card, i) => (
          <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
            <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '50%', boxShadow: 'var(--shadow-sm)' }}>
              {card.icon}
            </div>
            <div>
              <p className="text-small" style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{card.title}</p>
              <h2 className="heading-2" style={{ margin: 0, fontSize: '1.75rem' }}>{card.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <CheckSquare color="var(--primary-accent)" size={24} />
            <h2 className="heading-2" style={{ margin: 0 }}>Upcoming Tasks</h2>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-muted">No upcoming tasks assigned to you.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {upcomingTasks.map(task => (
                <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{task.title}</h3>
                    <p className="text-small">Priority: <span style={{ color: task.priority === 'High' ? '#ef4444' : 'var(--text-muted)' }}>{task.priority}</span></p>
                  </div>
                  {task.deadline && (
                    <span className="badge-gold">{format(new Date(task.deadline), 'MMM dd')}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Megaphone color="var(--secondary-accent)" size={24} />
            <h2 className="heading-2" style={{ margin: 0 }}>Company Announcements</h2>
          </div>
          {recentAnnouncements.length === 0 ? (
            <p className="text-muted">No recent announcements.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recentAnnouncements.map(ann => (
                <div key={ann.id} style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span className="badge-blue">{ann.type}</span>
                    <span className="text-small">{format(new Date(ann.date), 'MMM dd')}</span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.25rem' }}>{ann.title}</h3>
                  <p className="text-small" style={{ margin: 0 }}>{ann.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
