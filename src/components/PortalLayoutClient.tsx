'use client';

import { useState } from 'react';
import Navigation from './Navigation';
import Notifications from './Notifications';
import { Menu, X } from 'lucide-react';

export default function PortalLayoutClient({ 
  children, 
  user 
}: { 
  children: React.ReactNode, 
  user: { username: string, role: string, id: string } 
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div className={`sidebar-container ${isSidebarOpen ? 'open' : 'closed'}`}>
        <Navigation role={user.role} closeSidebar={() => setIsSidebarOpen(false)} />
      </div>

      {/* Main Content */}
      <div className="main-content">
        <header className="top-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button 
              className="hamburger-btn"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            >
              <Menu size={24} color="var(--text-main)" />
            </button>
            <div className="heading-2" style={{ margin: 0 }}>Welcome, {user.username}</div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span className="badge-gold">{user.role}</span>
            <Notifications />
          </div>
        </header>
        
        <main className="page-wrapper">
          {children}
        </main>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .sidebar-container {
          position: fixed;
          top: 0;
          left: 0;
          height: 100vh;
          z-index: 100;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          transform: translateX(-100%);
        }
        .sidebar-container.open {
          transform: translateX(0);
        }
        
        .sidebar-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          z-index: 90;
        }

        .hamburger-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          background: rgba(0,0,0,0.05);
          border: 1px solid rgba(0,0,0,0.1);
          transition: all 0.2s;
        }
        .hamburger-btn:hover {
          background: rgba(0,0,0,0.1);
        }
        
        @media (min-width: 1024px) {
          .sidebar-container {
            position: relative;
            transform: translateX(0) !important;
            width: ${isSidebarOpen ? '280px' : '0px'};
            overflow: hidden;
            transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
          .sidebar-overlay {
            display: none;
          }
        }
      `}} />
    </div>
  );
}
