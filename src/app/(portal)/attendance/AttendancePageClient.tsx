'use client';

import { useState } from 'react';
import { checkIn, checkOut, applyLeave, updateLeaveStatus } from '@/actions/attendance';
import { format } from 'date-fns';
import { Clock, CheckCircle2, XCircle } from 'lucide-react';

export default function AttendancePageClient({ 
  attendanceHistory, 
  leaveRequests, 
  todayRecord,
  currentUserRole
}: { 
  attendanceHistory: any[], 
  leaveRequests: any[],
  todayRecord: any,
  currentUserRole: string
}) {
  const [loading, setLoading] = useState(false);
  const [showLeaveForm, setShowLeaveForm] = useState(false);

  const handleCheckIn = async () => {
    setLoading(true);
    await checkIn();
    setLoading(false);
  };

  const handleCheckOut = async () => {
    setLoading(true);
    await checkOut();
    setLoading(false);
  };

  const handleLeaveSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    await applyLeave(formData);
    setShowLeaveForm(false);
    setLoading(false);
  };

  const canManageLeaves = currentUserRole === 'Admin' || currentUserRole === 'Manager';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 className="heading-1">Attendance & Leave</h1>
        <p className="text-body">Manage your daily attendance, apply for leaves, and track your history.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {/* Daily Attendance Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '3rem' }}>
          <Clock size={48} color="var(--primary-accent)" style={{ marginBottom: '1rem' }} />
          <h2 className="heading-2">Daily Attendance</h2>
          
          {todayRecord ? (
            <div style={{ marginTop: '1rem', width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="text-muted">Check-In:</span>
                <span style={{ fontWeight: 600 }}>{format(new Date(todayRecord.checkIn), 'hh:mm a')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <span className="text-muted">Check-Out:</span>
                <span style={{ fontWeight: 600 }}>{todayRecord.checkOut ? format(new Date(todayRecord.checkOut), 'hh:mm a') : '--:--'}</span>
              </div>
              
              {!todayRecord.checkOut && (
                <button className="btn-primary" style={{ width: '100%' }} onClick={handleCheckOut} disabled={loading}>
                  Check Out Now
                </button>
              )}
            </div>
          ) : (
            <button className="btn-primary" style={{ width: '100%', marginTop: '1.5rem' }} onClick={handleCheckIn} disabled={loading}>
              Check In Now
            </button>
          )}
        </div>

        {/* Leave Requests Card */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 className="heading-2" style={{ margin: 0 }}>Leave Management</h2>
            <button className="btn-secondary" onClick={() => setShowLeaveForm(!showLeaveForm)}>
              {showLeaveForm ? 'Cancel' : 'Apply Leave'}
            </button>
          </div>

          {showLeaveForm && (
            <form onSubmit={handleLeaveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem', padding: '1rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label className="text-small">Start Date</label>
                  <input name="startDate" type="date" required className="input-field" />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="text-small">End Date</label>
                  <input name="endDate" type="date" required className="input-field" />
                </div>
              </div>
              <textarea name="reason" placeholder="Reason for leave..." required className="input-field" rows={3}></textarea>
              <button type="submit" className="btn-primary" disabled={loading}>Submit Leave Request</button>
            </form>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {leaveRequests.map(leave => (
              <div key={leave.id} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div>
                    <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>{leave.user?.username} <span className="text-small text-muted">({leave.reason})</span></h4>
                    <p className="text-small">
                      {format(new Date(leave.startDate), 'MMM dd')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <span className={`badge-${leave.status === 'Approved' ? 'green' : leave.status === 'Rejected' ? 'gold' : 'blue'}`}>
                    {leave.status}
                  </span>
                </div>
                
                {canManageLeaves && leave.status === 'Pending' && (
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem', color: '#10b981', borderColor: 'rgba(16,185,129,0.2)' }} onClick={() => updateLeaveStatus(leave.id, 'Approved')}>
                      <CheckCircle2 size={16} /> Approve
                    </button>
                    <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem', color: '#ef4444', borderColor: 'rgba(239,68,68,0.2)' }} onClick={() => updateLeaveStatus(leave.id, 'Rejected')}>
                      <XCircle size={16} /> Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
            {leaveRequests.length === 0 && <p className="text-muted">No leave requests found.</p>}
          </div>
        </div>
      </div>

      {/* Attendance History */}
      <div className="card">
        <h2 className="heading-2" style={{ marginBottom: '1.5rem' }}>Recent Attendance History</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Date</th>
                {canManageLeaves && <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>User</th>}
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Check-In</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Check-Out</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendanceHistory.map(record => (
                <tr key={record.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>{format(new Date(record.date), 'MMM dd, yyyy')}</td>
                  {canManageLeaves && <td style={{ padding: '1rem' }}>{record.user?.username}</td>}
                  <td style={{ padding: '1rem' }}>{format(new Date(record.checkIn), 'hh:mm a')}</td>
                  <td style={{ padding: '1rem' }}>{record.checkOut ? format(new Date(record.checkOut), 'hh:mm a') : '-'}</td>
                  <td style={{ padding: '1rem' }}>
                    <span className={record.status === 'Present' ? 'badge-green' : 'badge-gold'}>{record.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {attendanceHistory.length === 0 && <p style={{ padding: '1rem', textAlign: 'center' }}>No attendance records found.</p>}
        </div>
      </div>
    </div>
  );
}
