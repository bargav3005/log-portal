'use client';

import { useState } from 'react';
import InternModal from '@/components/InternModal';
import { UserPlus, Award, Clock } from 'lucide-react';
import { generateInternCertificate } from '@/actions/hr';
import { format } from 'date-fns';

export default function InternPageClient({ 
  interns, 
  mentors,
  currentUserRole
}: { 
  interns: any[], 
  mentors: any[],
  currentUserRole: string
}) {
  const [showModal, setShowModal] = useState(false);
  const canManage = currentUserRole === 'Admin' || currentUserRole === 'Manager';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="heading-1">Intern Management</h1>
          <p className="text-body">Track internship progress, assign mentors, and generate completion certificates.</p>
        </div>
        {canManage && (
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <UserPlus size={20} /> Add Intern
          </button>
        )}
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Name</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Department</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Mentor</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Duration</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
              {canManage && <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Certificate</th>}
            </tr>
          </thead>
          <tbody>
            {interns.map(intern => {
              const isCompleted = new Date() > new Date(intern.internshipEnd);
              return (
                <tr key={intern.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>{intern.username}</td>
                  <td style={{ padding: '1rem' }}>{intern.department || '-'}</td>
                  <td style={{ padding: '1rem' }}>{intern.manager?.username || '-'}</td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                      <Clock size={14} /> 
                      {intern.internshipStart ? format(new Date(intern.internshipStart), 'MMM dd') : '?'} - 
                      {intern.internshipEnd ? format(new Date(intern.internshipEnd), 'MMM dd') : '?'}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span className={isCompleted ? 'badge-green' : 'badge-blue'}>
                      {isCompleted ? 'Completed' : 'In Progress'}
                    </span>
                  </td>
                  {canManage && (
                    <td style={{ padding: '1rem' }}>
                      {intern.certificateGenerated ? (
                        <span style={{ color: 'var(--primary-accent)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem', fontWeight: 600 }}>
                          <Award size={16} /> Issued
                        </span>
                      ) : (
                        <button 
                          className="btn-secondary" 
                          style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem' }} 
                          disabled={!isCompleted}
                          onClick={async () => await generateInternCertificate(intern.id)}
                        >
                          Generate
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {interns.length === 0 && <p style={{ padding: '1rem', textAlign: 'center' }}>No interns found.</p>}
      </div>

      {showModal && (
        <InternModal 
          onClose={() => setShowModal(false)} 
          mentors={mentors} 
        />
      )}
    </div>
  );
}
