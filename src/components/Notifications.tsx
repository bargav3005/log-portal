'use client';

import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';

export default function Notifications() {
  const [notifications, setNotifications] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const eventSource = new EventSource('/api/events');

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setNotifications((prev) => [data.message, ...prev].slice(0, 5));
      setUnread((prev) => prev + 1);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      <button 
        onClick={() => { setOpen(!open); setUnread(0); }} 
        style={{ padding: '0.5rem', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-color)' }}
      >
        <Bell size={20} color="var(--text-main)" />
        {unread > 0 && (
          <span style={{ position: 'absolute', top: -2, right: -2, width: 10, height: 10, backgroundColor: 'var(--primary-green)', borderRadius: '50%', border: '2px solid white' }}></span>
        )}
      </button>

      {open && (
        <div style={{ position: 'absolute', right: 0, top: '40px', width: '300px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 50, padding: '1rem' }}>
          <div className="heading-2" style={{ fontSize: '1rem', marginBottom: '1rem' }}>Notifications</div>
          {notifications.length === 0 ? (
            <div className="text-small">No new notifications</div>
          ) : (
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {notifications.map((n, i) => (
                <li key={i} className="text-small" style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
