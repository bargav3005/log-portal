'use client';

import { useState } from 'react';
import { createAnnouncement, deleteAnnouncement } from '@/actions/announcements';
import { Megaphone, Trash2, Plus, Calendar, Gift, Info, Star } from 'lucide-react';
import { format } from 'date-fns';

export default function AnnouncementPageClient({ 
  announcements,
  currentUserRole
}: { 
  announcements: any[],
  currentUserRole: string
}) {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const canManage = currentUserRole === 'Admin' || currentUserRole === 'Manager';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    await createAnnouncement(new FormData(e.currentTarget));
    setShowModal(false);
    setLoading(false);
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'Event': return <Star size={24} color="#f59e0b" />;
      case 'Holiday': return <Calendar size={24} color="#10b981" />;
      case 'Birthday': return <Gift size={24} color="#ec4899" />;
      default: return <Info size={24} color="#3b82f6" />;
    }
  };

  const getBadgeClass = (type: string) => {
    switch(type) {
      case 'Event': return 'badge-gold';
      case 'Holiday': return 'badge-green';
      case 'Birthday': return 'badge-blue'; // Using blue for contrast, or could create a custom badge
      default: return 'badge-blue';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="heading-1">Company Board</h1>
          <p className="text-body">Stay updated with latest notices, events, holidays, and birthdays.</p>
        </div>
        {canManage && (
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={20} /> New Post
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {announcements.map(ann => (
          <div key={ann.id} className="card" style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
            <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '50%' }}>
              {getIcon(ann.type)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <h2 className="heading-2" style={{ margin: 0, fontSize: '1.25rem' }}>{ann.title}</h2>
                  <span className={getBadgeClass(ann.type)}>{ann.type}</span>
                </div>
                {canManage && (
                  <button onClick={async () => {
                    if (confirm('Delete this announcement?')) await deleteAnnouncement(ann.id);
                  }} style={{ color: '#ef4444' }}>
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
              <p className="text-body" style={{ marginBottom: '1rem' }}>{ann.content}</p>
              <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <span>Posted by {ann.author?.username}</span>
                <span>Date: {format(new Date(ann.date), 'MMMM dd, yyyy')}</span>
              </div>
            </div>
          </div>
        ))}
        {announcements.length === 0 && <p className="text-muted">No announcements to display.</p>}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="heading-2 mb-4">Create Announcement</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input name="title" placeholder="Title" required className="input-field" />
              <select name="type" required className="input-field">
                <option value="Notice">Notice</option>
                <option value="Event">Event</option>
                <option value="Holiday">Holiday</option>
                <option value="Birthday">Birthday</option>
              </select>
              <label className="text-small">Date (e.g. date of event/holiday)</label>
              <input name="date" type="date" className="input-field" />
              <textarea name="content" placeholder="Details..." required className="input-field" rows={5}></textarea>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading}>Post</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
