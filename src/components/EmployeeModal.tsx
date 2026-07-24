'use client';

import { useState } from 'react';
import { createEmployee, updateEmployee } from '@/actions/hr';
import { X, Save } from 'lucide-react';

export default function EmployeeModal({ 
  onClose, 
  managers, 
  employee 
}: { 
  onClose: () => void, 
  managers: { id: string, username: string }[],
  employee?: any 
}) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const res = employee 
      ? await updateEmployee(employee.id, formData)
      : await createEmployee(formData);
      
    if (res.error) {
      setError(res.error);
      setLoading(false);
    } else {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={20} /></button>
        <h2 className="heading-2 mb-4">{employee ? 'Edit Employee' : 'Add Employee'}</h2>
        
        {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {!employee && (
            <>
              <input name="username" placeholder="Username" required className="input-field" />
              <input name="password" type="password" placeholder="Temporary Password" required className="input-field" />
            </>
          )}

          <select name="role" className="input-field" defaultValue={employee?.role || 'Employee'} disabled={!!employee}>
            <option value="Employee">Employee</option>
            <option value="Manager">Manager</option>
            <option value="Admin">Admin</option>
          </select>

          <input name="department" placeholder="Department (e.g. Engineering)" defaultValue={employee?.department || ''} required className="input-field" />
          
          <select name="managerId" className="input-field" defaultValue={employee?.managerId || ''}>
            <option value="">No Manager (Top Level)</option>
            {managers.map(m => (
              <option key={m.id} value={m.id}>{m.username}</option>
            ))}
          </select>

          {employee && (
            <select name="employmentStatus" className="input-field" defaultValue={employee.employmentStatus}>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Terminated">Terminated</option>
            </select>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn-primary" disabled={loading}>
              <Save size={18} /> {loading ? 'Saving...' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
