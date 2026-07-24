import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/auth';

const protectedRoutes = ['/dashboard', '/workspace', '/admin'];
const publicRoutes = ['/login', '/'];

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  const isProtectedRoute = protectedRoutes.some(route => path.startsWith(route));
  const isPublicRoute = publicRoutes.includes(path);
  
  const cookie = request.cookies.get('session')?.value;
  const session = cookie ? await decrypt(cookie) : null;
  
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  if (path.startsWith('/admin') && session?.role !== 'Admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  if (isPublicRoute && session && path === '/login') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
