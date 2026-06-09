import { NextRequest, NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const pathname = request.nextUrl.pathname;

  // Rutas que NO requieren login
  const publicRoutes = ['/login', '/registro'];

  // Si ya está logueado y va al login → redirigir a home
  if (token && pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Si NO tiene token y quiere entrar a ruta protegida → al login
  if (!token && !publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

// Configuración obligatoria
export const config = {
  matcher: [
    '/',
    '/admin/:path*',
    '/dueno/:path*',
    '/user/:path*',
    '/dashboard/:path*',
  ],
};