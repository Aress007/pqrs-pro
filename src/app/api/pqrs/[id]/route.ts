import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withAuthAndSubscription } from '@/lib/subscription';

// GET - Obtener PQRS por ID
export async function GET(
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
    const pqrs = await db.pQRS.findFirst({
      where: {
        id,
        empresaId: user.empresaId
      },
      include: {
        creadoPor: {
          select: { id: true, nombre: true, email: true }
        },
        asignadoA: {
          select: { id: true, nombre: true, email: true }
        },
        clasificacion: true,
        respuestas: {
          include: {
            usuario: {
              select: { id: true, nombre: true, email: true }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!pqrs) {
      return NextResponse.json(
        { error: 'PQRS no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ pqrs });

  } catch (error) {
    console.error('Error al obtener PQRS:', error);
    return NextResponse.json(
      { error: 'Error al obtener PQRS' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar PQRS
export async function PUT(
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
    const {
      titulo,
      descripcion,
      estado,
      prioridad,
      asignadoAId,
      clasificacionId
    } = body;

    // Verificar que el PQRS existe y pertenece a la empresa
    const pqrsExistente = await db.pQRS.findFirst({
      where: { id, empresaId: user.empresaId }
    });

    if (!pqrsExistente) {
      return NextResponse.json(
        { error: 'PQRS no encontrado' },
        { status: 404 }
      );
    }

    // Preparar datos de actualización
    const updateData: any = {};
    
    if (titulo) updateData.titulo = titulo;
    if (descripcion) updateData.descripcion = descripcion;
    if (estado) {
      updateData.estado = estado;
      if (estado === 'Resuelto' || estado === 'Cerrado') {
        updateData.fechaResolucion = new Date();
      }
    }
    if (prioridad) updateData.prioridad = prioridad;
    if (asignadoAId !== undefined) updateData.asignadoAId = asignadoAId;
    if (clasificacionId !== undefined) updateData.clasificacionId = clasificacionId;

    const pqrsActualizado = await db.pQRS.update({
      where: { id },
      data: updateData,
      include: {
        creadoPor: {
          select: { id: true, nombre: true, email: true }
        },
        asignadoA: {
          select: { id: true, nombre: true, email: true }
        }
      }
    });

    return NextResponse.json({
      message: 'PQRS actualizado exitosamente',
      pqrs: pqrsActualizado
    });

  } catch (error) {
    console.error('Error al actualizar PQRS:', error);
    return NextResponse.json(
      { error: 'Error al actualizar PQRS' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar PQRS
export async function DELETE(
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
    // Verificar que el PQRS existe y pertenece a la empresa
    const pqrsExistente = await db.pQRS.findFirst({
      where: { id, empresaId: user.empresaId }
    });

    if (!pqrsExistente) {
      return NextResponse.json(
        { error: 'PQRS no encontrado' },
        { status: 404 }
      );
    }

    // Eliminar respuestas primero (cascade)
    await db.respuesta.deleteMany({
      where: { pqrsId: id }
    });

    // Eliminar PQRS
    await db.pQRS.delete({
      where: { id }
    });

    return NextResponse.json({
      message: 'PQRS eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar PQRS:', error);
    return NextResponse.json(
      { error: 'Error al eliminar PQRS' },
      { status: 500 }
    );
  }
}
