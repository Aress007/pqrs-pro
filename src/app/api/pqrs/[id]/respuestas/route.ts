import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuthAndSubscription } from '@/lib/subscription';

// POST - Agregar respuesta a PQRS
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await withAuthAndSubscription(request);
  
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  const { user } = authResult;
  const { id } = await params;

  try {
    const body = await request.json();
    const { contenido } = body;

    if (!contenido || contenido.trim().length === 0) {
      return NextResponse.json(
        { error: 'El contenido de la respuesta es requerido' },
        { status: 400 }
      );
    }

    // Verificar que el PQRS existe y pertenece a la empresa
    const pqrs = await db.pQRS.findFirst({
      where: { id, empresaId: user.empresaId }
    });

    if (!pqrs) {
      return NextResponse.json(
        { error: 'PQRS no encontrado' },
        { status: 404 }
      );
    }

    const respuesta = await db.respuesta.create({
      data: {
        contenido: contenido.trim(),
        pqrsId: id,
        usuarioId: user.userId
      },
      include: {
        usuario: {
          select: { id: true, nombre: true }
        }
      }
    });

    return NextResponse.json({
      message: 'Respuesta agregada exitosamente',
      respuesta
    });

  } catch (error) {
    console.error('Error al agregar respuesta:', error);
    return NextResponse.json(
      { error: 'Error al agregar respuesta' },
      { status: 500 }
    );
  }
}
