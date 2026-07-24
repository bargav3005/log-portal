'use client';

import { useState } from 'react';
import { createIntern } from '@/actions/hr';
import { X, Save } from 'lucide-react';

export default function InternModal({ 
  onClose, 
  mentors 
}: { 
  onClose: () => void, 
  mentors: { id: string, username: string }[]
}) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const res = await createIntern(formData);
      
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
        <h2 className="heading-2 mb-4">Add New Intern</h2>
        
        {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input name="username" placeholder="Intern Name / Username" required className="input-field" />
          <input name="password" type="password" placeholder="Temporary Password" required className="input-field" />
          <input name="department" placeholder="Department" required className="input-field" />
          
          <select name="mentorId" className="input-field" required>
            <option value="">Assign Mentor</option>
            {mentors.map(m => (
              <option key={m.id} value={m.id}>{m.username}</option>
            ))}
          </select>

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

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn-primary" disabled={loading}>
              <Save size={18} /> {loading ? 'Saving...' : 'Add Intern'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
