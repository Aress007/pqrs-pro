import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken, checkSubscription } from '@/lib/subscription';

export async function GET(request: NextRequest) {
  const user = await verifyToken(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'No autorizado' },
      { status: 401 }
    );
  }

  try {
    const empresa = await db.empresa.findUnique({
      where: { id: user.empresaId },
      include: {
        _count: {
          select: { 
            usuarios: true, 
            pqrs: true 
          }
        }
      }
    });

    if (!empresa) {
      return NextResponse.json(
        { error: 'Empresa no encontrada' },
        { status: 404 }
      );
    }

    const subscription = await checkSubscription(user.empresaId);

    return NextResponse.json({
      empresa: {
        id: empresa.id,
        nombre: empresa.nombre,
        nit: empresa.nit,
        email: empresa.email,
        telefono: empresa.telefono,
        direccion: empresa.direccion,
        ciudad: empresa.ciudad,
        departamento: empresa.departamento,
        planType: empresa.planType,
        trialEndDate: empresa.trialEndDate,
        isActive: empresa.isActive,
        createdAt: empresa.createdAt,
        _count: empresa._count
      },
      subscription
    });

  } catch (error) {
    console.error('Error al obtener estado:', error);
    return NextResponse.json(
      { error: 'Error al obtener estado de la empresa' },
      { status: 500 }
    );
  }
}
