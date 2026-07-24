import { getSession } from '@/lib/auth';
import PortalLayoutClient from '@/components/PortalLayoutClient';
import { redirect } from 'next/navigation';

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  
  if (!session) {
    redirect('/login');
  }

  return (
    <PortalLayoutClient user={session}>
      {children}
    </PortalLayoutClient>
  );
}
