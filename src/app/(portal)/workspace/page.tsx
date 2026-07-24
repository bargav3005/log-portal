import { prisma } from '@/lib/prisma';
import KanbanBoard from '@/components/KanbanBoard';
import { getSession } from '@/lib/auth';
import { createTask } from '@/actions/task';
import { format } from 'date-fns';
import { PlusCircle, Clock, Activity } from 'lucide-react';

export default async function WorkspacePage() {
  const session = await getSession();
  if (!session) return null;

  let project = await prisma.project.findFirst();
  if (!project) {
    project = await prisma.project.create({ data: { name: 'Alpha Startup Portal', description: 'Internal portal development' } });
  }

  const tasks = await prisma.task.findMany({
    where: { projectId: project.id },
    include: { 
      assignee: { select: { username: true } },
      subtasks: true,
      comments: true,
    },
    orderBy: { createdAt: 'desc' }
  });

  const auditLogs = await prisma.auditLog.findMany({
    include: { user: { select: { username: true } } },
    orderBy: { timestamp: 'desc' },
    take: 10
  });

  const users = await prisma.user.findMany({ select: { id: true, username: true } });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="heading-1" style={{ marginBottom: '0.25rem' }}>{project.name}</h1>
          <p className="text-body">{project.description}</p>
        </div>
        
        <form action={createTask} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem 1.5rem', width: '500px' }}>
          <input type="hidden" name="projectId" value={project.id} />
          <input name="title" className="input-field" placeholder="New Task Title..." required style={{ flex: 1, padding: '0.5rem 1rem' }} />
          <select name="assigneeId" className="input-field" style={{ width: '130px', padding: '0.5rem 1rem' }}>
            <option value="">Unassigned</option>
            {users.map((u: any) => (
              <option key={u.id} value={u.id}>{u.username}</option>
            ))}
          </select>
          <button type="submit" className="btn-primary" style={{ padding: '0.5rem 1rem' }}>
            <PlusCircle size={18} /> Add
          </button>
        </form>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', flex: 1, minHeight: 0 }}>
        
        {/* Kanban Board Area */}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <KanbanBoard initialTasks={tasks} currentUser={session.id} />
        </div>

        {/* Audit Log Feed */}
        <div className="card" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '1.5rem', maxHeight: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Activity color="var(--primary-accent)" size={24} />
            <h2 className="heading-2" style={{ margin: 0, fontSize: '1.25rem' }}>Activity Feed</h2>
          </div>
          
          {auditLogs.length === 0 ? (
            <p className="text-body" style={{ textAlign: 'center', marginTop: '2rem' }}>No activity yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {auditLogs.map((log: any) => (
                <li key={log.id} style={{ fontSize: '0.9rem', position: 'relative', paddingLeft: '1rem', borderLeft: '2px solid var(--border-color)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{log.user.username}</span>{' '}
                  <span style={{ color: 'var(--text-muted)' }}>{log.action}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                    <Clock size={12} /> {format(new Date(log.timestamp), 'MMM dd, p')}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}
