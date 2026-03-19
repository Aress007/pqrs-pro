import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { db } from '@/lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'pqrs-pro-secret-key-2024';

export interface AuthUser {
  userId: string;
  empresaId: string;
  email: string;
  rol: string;
}

export interface SubscriptionStatus {
  isActive: boolean;
  planType: string;
  daysRemaining: number | null;
  isExpired: boolean;
}

/**
 * Verifica el token JWT y retorna el usuario
 */
export async function verifyToken(request: NextRequest): Promise<AuthUser | null> {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Verifica el estado de la suscripción de una empresa
 */
export async function checkSubscription(empresaId: string): Promise<SubscriptionStatus> {
  const empresa = await db.empresa.findUnique({
    where: { id: empresaId }
  });

  if (!empresa) {
    return {
      isActive: false,
      planType: 'TRIAL',
      daysRemaining: 0,
      isExpired: true
    };
  }

  // Si la empresa está inactiva
  if (!empresa.isActive) {
    return {
      isActive: false,
      planType: empresa.planType,
      daysRemaining: 0,
      isExpired: true
    };
  }

  // Planes de pago siempre activos
  if (empresa.planType === 'MICRO' || empresa.planType === 'ENTERPRISE') {
    return {
      isActive: true,
      planType: empresa.planType,
      daysRemaining: null,
      isExpired: false
    };
  }

  // Verificar trial
  if (empresa.planType === 'TRIAL' && empresa.trialEndDate) {
    const endDate = new Date(empresa.trialEndDate);
    const now = new Date();
    const diffTime = endDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return {
      isActive: diffDays > 0,
      planType: empresa.planType,
      daysRemaining: diffDays > 0 ? diffDays : 0,
      isExpired: diffDays <= 0
    };
  }

  return {
    isActive: true,
    planType: empresa.planType,
    daysRemaining: null,
    isExpired: false
  };
}

/**
 * Middleware para verificar autenticación y suscripción
 * Retorna respuesta de error si hay problemas, o null si todo está bien
 */
export async function withAuthAndSubscription(
  request: NextRequest
): Promise<{ user: AuthUser; subscription: SubscriptionStatus } | NextResponse> {
  // Verificar token
  const user = await verifyToken(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'No autorizado', code: 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  // Verificar suscripción
  const subscription = await checkSubscription(user.empresaId);

  if (subscription.isExpired) {
    return NextResponse.json(
      { 
        error: 'Su período de prueba ha expirado. Por favor, actualice su plan para continuar.',
        code: 'SUBSCRIPTION_EXPIRED',
        subscription
      },
      { status: 402 } // Payment Required
    );
  }

  return { user, subscription };
}
