'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, LogOut, CheckSquare, Shield, Megaphone, 
  Users, UserPlus, Calendar, Briefcase, FileText, BarChart, 
  X 
} from 'lucide-react';
import { logoutAction } from '@/actions/auth';

export default function Navigation({ role, closeSidebar }: { role: string, closeSidebar: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logoutAction();
    router.push('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} />, roles: ['Admin', 'Manager', 'Employee', 'Intern'] },
    { name: 'Employees', path: '/employees', icon: <Users size={20} />, roles: ['Admin', 'Manager'] },
    { name: 'Interns', path: '/interns', icon: <UserPlus size={20} />, roles: ['Admin', 'Manager'] },
    { name: 'Attendance & Leave', path: '/attendance', icon: <Calendar size={20} />, roles: ['Admin', 'Manager', 'Employee', 'Intern'] },
    { name: 'Projects', path: '/projects', icon: <Briefcase size={20} />, roles: ['Admin', 'Manager', 'Employee', 'Intern'] },
    { name: 'Tasks (Kanban)', path: '/workspace', icon: <CheckSquare size={20} />, roles: ['Admin', 'Manager', 'Employee', 'Intern'] },
    { name: 'Recruitment', path: '/recruitment', icon: <FileText size={20} />, roles: ['Admin', 'Manager'] },
    { name: 'Announcements', path: '/announcements', icon: <Megaphone size={20} />, roles: ['Admin', 'Manager', 'Employee', 'Intern'] },
    { name: 'Reports', path: '/reports', icon: <BarChart size={20} />, roles: ['Admin', 'Manager'] },
  ];

  if (role === 'Admin') {
    navItems.push({ name: 'Admin Panel', path: '/admin', icon: <Shield size={20} />, roles: ['Admin'] });
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Megaphone color="var(--primary-accent)" size={24} />
          StartupPortal
        </div>
        <button className="mobile-close-btn" onClick={closeSidebar}>
          <X size={24} />
        </button>
      </div>
      
      <nav style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }} className="custom-scroll">
        {navItems
          .filter(item => item.roles.includes(role))
          .map((item) => {
          const isActive = pathname.startsWith(item.path);
          return (
            <Link key={item.path} href={item.path} className={`nav-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
              {item.icon}
              {item.name}
            </Link>
          );
        })}
      </nav>

      <button className="nav-link" onClick={handleLogout} style={{ width: '100%', justifyContent: 'flex-start', marginTop: '1rem' }}>
        <LogOut size={20} />
        Logout
      </button>

      <style dangerouslySetInnerHTML={{__html: `
        .sidebar {
          width: 280px;
          height: 100vh;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          padding: 1.5rem;
          z-index: 10;
        }
        .sidebar-logo {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          text-shadow: 0 0 10px rgba(16, 185, 129, 0.2);
        }
        .mobile-close-btn {
          display: none;
          color: var(--text-muted);
        }
        .custom-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: rgba(0,0,0,0.1);
          border-radius: 4px;
        }
        @media (max-width: 1023px) {
          .mobile-close-btn {
            display: block;
          }
        }
      `}} />
    </aside>
  );
}
