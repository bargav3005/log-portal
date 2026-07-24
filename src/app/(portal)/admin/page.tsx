import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Shield, UserCog, Trash2, Calendar } from 'lucide-react';
import { updateUserRole, deleteUser } from '@/actions/admin';
import { format } from 'date-fns';

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== 'Admin') {
    redirect('/dashboard');
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { tasks: true }
      }
    }
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ background: 'var(--primary-accent-light)', padding: '1rem', borderRadius: 'var(--radius-lg)' }}>
          <Shield color="var(--primary-accent)" size={32} />
        </div>
        <div>
          <h1 className="heading-1" style={{ marginBottom: '0.25rem' }}>Admin Dashboard</h1>
          <p className="text-body">Manage users, roles, and system settings.</p>
        </div>
      </div>

      <div className="card" style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <UserCog color="var(--primary-accent)" size={24} />
          <h2 className="heading-2" style={{ margin: 0 }}>User Management</h2>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Username</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Role</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Joined</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Tasks Assigned</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem', fontWeight: 500 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      {user.username}
                      {session.userId === user.id && <span className="badge-blue" style={{ fontSize: '0.65rem' }}>You</span>}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <form action={async (formData) => {
                      'use server';
                      await updateUserRole(user.id, formData.get('role') as string);
                    }} style={{ display: 'flex', gap: '0.5rem' }}>
                      <select 
                        name="role" 
                        defaultValue={user.role}
                        className="input-field" 
                        style={{ width: '120px', padding: '0.5rem' }}
                        disabled={session.userId === user.id}
                      >
                        <option value="Admin">Admin</option>
                        <option value="User">User</option>
                        <option value="Observer">Observer</option>
                      </select>
                      {session.userId !== user.id && (
                        <button type="submit" className="btn-secondary" style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}>Save</button>
                      )}
                    </form>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Calendar size={14} /> {format(new Date(user.createdAt), 'MMM dd, yyyy')}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span className="badge-gold">{user._count.tasks}</span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <form action={async () => {
                      'use server';
                      await deleteUser(user.id);
                    }}>
                      <button 
                        type="submit" 
                        className="btn-danger" 
                        style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        disabled={session.userId === user.id}
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
