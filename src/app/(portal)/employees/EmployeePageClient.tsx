'use client';

import { useState } from 'react';
import EmployeeModal from '@/components/EmployeeModal';
import { UserPlus, Settings, Trash2 } from 'lucide-react';
import { deleteUser } from '@/actions/admin';

export default function EmployeePageClient({ 
  employees, 
  managers,
  currentUserRole
}: { 
  employees: any[], 
  managers: any[],
  currentUserRole: string
}) {
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);

  const canManage = currentUserRole === 'Admin' || currentUserRole === 'Manager';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="heading-1">Employee Directory</h1>
          <p className="text-body">Manage all full-time employees, assign managers, and update departments.</p>
        </div>
        {canManage && (
          <button className="btn-primary" onClick={() => { setEditingEmployee(null); setShowModal(true); }}>
            <UserPlus size={20} /> Add Employee
          </button>
        )}
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Name</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Role</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Department</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Manager</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
              {canManage && <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                <td style={{ padding: '1rem', fontWeight: 600 }}>{emp.username}</td>
                <td style={{ padding: '1rem' }}><span className="badge-blue">{emp.role}</span></td>
                <td style={{ padding: '1rem' }}>{emp.department || '-'}</td>
                <td style={{ padding: '1rem' }}>{emp.manager?.username || '-'}</td>
                <td style={{ padding: '1rem' }}>
                  <span className={emp.employmentStatus === 'Active' ? 'badge-green' : 'badge-gold'}>
                    {emp.employmentStatus}
                  </span>
                </td>
                {canManage && (
                  <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                    <button className="btn-secondary" style={{ padding: '0.5rem' }} onClick={() => { setEditingEmployee(emp); setShowModal(true); }}>
                      <Settings size={16} />
                    </button>
                    {currentUserRole === 'Admin' && (
                      <button className="btn-danger" style={{ padding: '0.5rem' }} onClick={async () => {
                        if (confirm('Are you sure you want to delete this employee?')) {
                          await deleteUser(emp.id);
                        }
                      }}>
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {employees.length === 0 && <p style={{ padding: '1rem', textAlign: 'center' }}>No employees found.</p>}
      </div>

      {showModal && (
        <EmployeeModal 
          onClose={() => setShowModal(false)} 
          managers={managers} 
          employee={editingEmployee} 
        />
      )}
    </div>
  );
}
