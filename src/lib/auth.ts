import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from './db';
import type { Usuario, Empresa } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'pqrs-saas-secret-key-change-in-production';

export interface JWTPayload {
  usuarioId: string;
  empresaId: string;
  email: string;
  rol: string;
}

export interface AuthUser {
  id: string;
  email: string;
  nombre: string;
  rol: string;
  empresa: {
    id: string;
    nombre: string;
    planType: string;
    isActive: boolean;
    trialEndDate: Date | null;
  };
}

// Generar hash de contraseña
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

// Verificar contraseña
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

// Generar JWT token
export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

// Verificar JWT token
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

// Obtener usuario desde token
export async function getUserFromToken(token: string): Promise<AuthUser | null> {
  const payload = verifyToken(token);
  if (!payload) return null;

  const usuario = await db.usuario.findUnique({
    where: { id: payload.usuarioId },
    include: {
      empresa: true,
    },
  });

  if (!usuario || !usuario.activo) return null;

  return {
    id: usuario.id,
    email: usuario.email,
    nombre: usuario.nombre,
    rol: usuario.rol,
    empresa: {
      id: usuario.empresa.id,
      nombre: usuario.empresa.nombre,
      planType: usuario.empresa.planType,
      isActive: usuario.empresa.isActive,
      trialEndDate: usuario.empresa.trialEndDate,
    },
  };
}

// Verificar si la suscripción está activa
export function isSubscriptionActive(empresa: { planType: string; trialEndDate: Date | null; isActive: boolean }): {
  active: boolean;
  daysRemaining: number | null;
  isTrial: boolean;
} {
  // Si es plan de pago, siempre activo (en producción se verificaría con pasarela de pago)
  if (empresa.planType === 'MICRO' || empresa.planType === 'ENTERPRISE') {
    return { active: empresa.isActive, daysRemaining: null, isTrial: false };
  }

  // Si es TRIAL, verificar fecha de expiración
  if (empresa.planType === 'TRIAL' && empresa.trialEndDate) {
    const now = new Date();
    const trialEnd = new Date(empresa.trialEndDate);
    const daysRemaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      active: daysRemaining > 0 && empresa.isActive,
      daysRemaining: Math.max(0, daysRemaining),
      isTrial: true,
    };
  }

  return { active: false, daysRemaining: 0, isTrial: true };
}

// Generar número de radicado único
export function generateRadicado(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return `PQRS-${year}-${random}`;
}
