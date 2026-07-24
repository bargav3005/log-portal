'use client';

import { useState } from 'react';
import { processPayroll, markPayrollPaid } from '@/actions/payroll';
import { DollarSign, BarChart2, Users, FileText, CheckCircle, Calculator, X } from 'lucide-react';
import { format } from 'date-fns';

export default function ReportsPageClient({ 
  payrolls, 
  users,
  stats
}: { 
  payrolls: any[],
  users: any[],
  stats: any
}) {
  const [showPayrollModal, setShowPayrollModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Calculator states
  const [basic, setBasic] = useState(0);
  const [allow, setAllow] = useState(0);
  const [deduct, setDeduct] = useState(0);
  const net = basic + allow - deduct;

  const handlePayrollSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    await processPayroll(new FormData(e.currentTarget));
    setShowPayrollModal(false);
    setLoading(false);
  };

  const getMonthName = (m: number) => {
    const d = new Date();
    d.setMonth(m - 1);
    return d.toLocaleString('default', { month: 'long' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="heading-1">Reports & Payroll</h1>
          <p className="text-body">Process payroll with real formulas, and view company-wide performance stats.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowPayrollModal(true)}>
          <Calculator size={20} /> Process Payroll
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '50%' }}><Users size={24} color="#3b82f6" /></div>
          <div><p className="text-small text-muted mb-1">Total Users</p><h2 className="heading-2 m-0">{stats.totalUsers}</h2></div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '50%' }}><FileText size={24} color="#10b981" /></div>
          <div><p className="text-small text-muted mb-1">Completed Tasks</p><h2 className="heading-2 m-0">{stats.completedTasks}</h2></div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '50%' }}><BarChart2 size={24} color="#f59e0b" /></div>
          <div><p className="text-small text-muted mb-1">Total Projects</p><h2 className="heading-2 m-0">{stats.totalProjects}</h2></div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '50%' }}><DollarSign size={24} color="#ec4899" /></div>
          <div><p className="text-small text-muted mb-1">YTD Payroll Processed</p><h2 className="heading-2 m-0">${stats.ytdPayroll.toLocaleString()}</h2></div>
        </div>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <h2 className="heading-2" style={{ marginBottom: '1.5rem' }}>Payroll History</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Employee</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Period</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Basic</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Allowances</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Deductions</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Net Pay</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
              <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.map(pr => (
              <tr key={pr.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                <td style={{ padding: '1rem', fontWeight: 600 }}>{pr.user?.username}</td>
                <td style={{ padding: '1rem' }}>{getMonthName(pr.month)} {pr.year}</td>
                <td style={{ padding: '1rem' }}>${pr.basicPay.toLocaleString()}</td>
                <td style={{ padding: '1rem', color: '#10b981' }}>+${pr.allowances.toLocaleString()}</td>
                <td style={{ padding: '1rem', color: '#ef4444' }}>-${pr.deductions.toLocaleString()}</td>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>${pr.netPay.toLocaleString()}</td>
                <td style={{ padding: '1rem' }}>
                  <span className={pr.status === 'Paid' ? 'badge-green' : 'badge-gold'}>{pr.status}</span>
                </td>
                <td style={{ padding: '1rem' }}>
                  {pr.status === 'Pending' && (
                    <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => markPayrollPaid(pr.id)}>
                      <CheckCircle size={14} style={{ marginRight: '0.25rem' }} /> Mark Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {payrolls.length === 0 && <p style={{ padding: '1rem', textAlign: 'center' }}>No payroll records found.</p>}
      </div>

      {showPayrollModal && (
        <div className="modal-overlay" onClick={() => setShowPayrollModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowPayrollModal(false)}><X size={20} /></button>
            <h2 className="heading-2 mb-4">Process Payroll</h2>
            <form onSubmit={handlePayrollSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <select name="userId" required className="input-field">
                <option value="">Select Employee</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.username} ({u.role})</option>
                ))}
              </select>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label className="text-small">Month (1-12)</label>
                  <input name="month" type="number" min="1" max="12" defaultValue={new Date().getMonth() + 1} required className="input-field" />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="text-small">Year</label>
                  <input name="year" type="number" defaultValue={new Date().getFullYear()} required className="input-field" />
                </div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <h3 className="heading-3 mb-2" style={{ fontSize: '1rem' }}>Payroll Calculator</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="text-small" style={{ width: '100px' }}>Basic Pay $</label>
                    <input name="basicPay" type="number" step="0.01" className="input-field" value={basic} onChange={e => setBasic(Number(e.target.value))} style={{ flex: 1 }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="text-small" style={{ width: '100px' }}>Allowances $</label>
                    <input name="allowances" type="number" step="0.01" className="input-field" value={allow} onChange={e => setAllow(Number(e.target.value))} style={{ flex: 1 }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="text-small" style={{ width: '100px' }}>Deductions $</label>
                    <input name="deductions" type="number" step="0.01" className="input-field" value={deduct} onChange={e => setDeduct(Number(e.target.value))} style={{ flex: 1 }} />
                  </div>
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.25rem', display: 'flex', justifyContent: 'space-between' }}>
                    <strong>Net Pay:</strong>
                    <strong style={{ color: 'var(--primary-accent)', fontSize: '1.25rem' }}>${net.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>Submit Payroll</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
