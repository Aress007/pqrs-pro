import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, isSubscriptionActive } from './auth';
import { db } from './db';

// Rutas que no requieren autenticación
const publicRoutes = [
  '/',
  '/login',
  '/register',
  '/precios',
  '/api/auth/login',
  '/api/auth/register',
];

// Rutas que requieren autenticación pero no suscripción activa
const authOnlyRoutes = [
  '/api/auth/me',
  '/api/empresa/status',
];

// Verificar si una ruta es pública
function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some(route => pathname === route || pathname.startsWith('/api/auth/'));
}

// Verificar si es ruta de autenticación solamente
function isAuthOnlyRoute(pathname: string): boolean {
  return authOnlyRoutes.some(route => pathname === route);
}

// Middleware de verificación de suscripción
export async function subscriptionMiddleware(request: NextRequest): Promise<NextResponse | null> {
  const { pathname } = request.nextUrl;

  // Permitir archivos estáticos y favicon
  if (pathname.startsWith('/_next') || pathname.startsWith('/favicon') || pathname.includes('.')) {
    return null;
  }

  // Permitir rutas públicas
  if (isPublicRoute(pathname)) {
    return null;
  }

  // Obtener token del header Authorization
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    // Si es una API route, retornar 401
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'No autorizado', message: 'Token de autenticación requerido' },
        { status: 401 }
      );
    }
    // Si es una página, redirigir a login
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Verificar token
  const payload = verifyToken(token);
  if (!payload) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Token inválido', message: 'El token de autenticación es inválido o ha expirado' },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Verificar estado de la empresa
  const empresa = await db.empresa.findUnique({
    where: { id: payload.empresaId },
    select: {
      id: true,
      planType: true,
      trialEndDate: true,
      isActive: true,
    },
  });

  if (!empresa) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Empresa no encontrada', message: 'La empresa asociada no existe' },
        { status: 404 }
      );
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Verificar suscripción (excepto para rutas de solo autenticación)
  if (!isAuthOnlyRoute(pathname)) {
    const subscriptionStatus = isSubscriptionActive(empresa);

    if (!subscriptionStatus.active) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          {
            error: 'Suscripción expirada',
            message: subscriptionStatus.isTrial
              ? 'Su período de prueba ha expirado. Por favor, actualice su plan.'
              : 'Su suscripción no está activa.',
            subscriptionExpired: true,
            isTrial: subscriptionStatus.isTrial,
          },
          { status: 402 }
        );
      }
      // Redirigir a página de precios si la suscripción expiró
      return NextResponse.redirect(new URL('/precios?expired=true', request.url));
    }
  }

  // Continuar con la solicitud
  return null;
}

// Función helper para verificar suscripción en API routes
export async function checkSubscription(request: NextRequest): Promise<{
  valid: boolean;
  userId?: string;
  empresaId?: string;
  response?: NextResponse;
}> {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return {
      valid: false,
      response: NextResponse.json(
        { error: 'No autorizado', message: 'Token de autenticación requerido' },
        { status: 401 }
      ),
    };
  }

  const payload = verifyToken(token);
  if (!payload) {
    return {
      valid: false,
      response: NextResponse.json(
        { error: 'Token inválido', message: 'El token es inválido o ha expirado' },
        { status: 401 }
      ),
    };
  }

  const empresa = await db.empresa.findUnique({
    where: { id: payload.empresaId },
  });

  if (!empresa) {
    return {
      valid: false,
      response: NextResponse.json(
        { error: 'Empresa no encontrada' },
        { status: 404 }
      ),
    };
  }

  const subscriptionStatus = isSubscriptionActive(empresa);
  if (!subscriptionStatus.active) {
    return {
      valid: false,
      response: NextResponse.json(
        {
          error: 'Suscripción expirada',
          message: 'Su período de prueba ha expirado',
          subscriptionExpired: true,
        },
        { status: 402 }
      ),
    };
  }

  return {
    valid: true,
    userId: payload.usuarioId,
    empresaId: payload.empresaId,
  };
}
