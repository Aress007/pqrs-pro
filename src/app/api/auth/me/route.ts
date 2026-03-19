import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { db } from '@/lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'pqrs-pro-secret-key-2024';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Token no proporcionado' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);

    // Verificar token
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: string;
      empresaId: string;
    };

    // Obtener usuario actualizado
    const usuario = await db.usuario.findUnique({
      where: { id: decoded.userId },
      include: {
        empresa: true
      }
    });

    if (!usuario) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rol: usuario.rol,
        empresaId: usuario.empresaId,
        empresa: {
          id: usuario.empresa.id,
          nombre: usuario.empresa.nombre,
          nit: usuario.empresa.nit,
          planType: usuario.empresa.planType,
          trialEndDate: usuario.empresa.trialEndDate,
          isActive: usuario.empresa.isActive
        }
      }
    });

  } catch (error) {
    console.error('Error en /me:', error);
    
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json(
        { error: 'Token inválido' },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
