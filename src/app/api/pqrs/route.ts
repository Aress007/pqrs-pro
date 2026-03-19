import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken, checkSubscription } from '@/lib/subscription';
import { 
  clasificarPQRS, 
  generarNumeroRadicado, 
  calcularFechaLimite 
} from '@/lib/nlp-service';

// GET - Listar PQRS
export async function GET(request: NextRequest) {
  const user = await verifyToken(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'No autorizado', code: 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  const subscription = await checkSubscription(user.empresaId);
  
  if (subscription.isExpired) {
    return NextResponse.json(
      { 
        error: 'Su período de prueba ha expirado. Por favor, actualice su plan para continuar.',
        code: 'SUBSCRIPTION_EXPIRED',
        subscription
      },
      { status: 402 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const estado = searchParams.get('estado');
    const tipo = searchParams.get('tipo');
    const prioridad = searchParams.get('prioridad');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const where: any = {
      empresaId: user.empresaId
    };

    if (estado) where.estado = estado;
    if (tipo) where.tipo = tipo;
    if (prioridad) where.prioridad = prioridad;

    const [pqrs, total] = await Promise.all([
      db.pQRS.findMany({
        where,
        include: {
          creadoPor: {
            select: { id: true, nombre: true, email: true }
          },
          asignadoA: {
            select: { id: true, nombre: true, email: true }
          },
          clasificacion: true,
          _count: {
            select: { respuestas: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      db.pQRS.count({ where })
    ]);

    return NextResponse.json({
      pqrs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error al listar PQRS:', error);
    return NextResponse.json(
      { error: 'Error al obtener PQRS' },
      { status: 500 }
    );
  }
}

// POST - Crear nuevo PQRS
export async function POST(request: NextRequest) {
  const user = await verifyToken(request);
  
  if (!user) {
    return NextResponse.json(
      { error: 'No autorizado', code: 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  const subscription = await checkSubscription(user.empresaId);
  
  if (subscription.isExpired) {
    return NextResponse.json(
      { 
        error: 'Su período de prueba ha expirado. Por favor, actualice su plan para continuar.',
        code: 'SUBSCRIPTION_EXPIRED',
        subscription
      },
      { status: 402 }
    );
  }

  try {
    const body = await request.json();
    const {
      titulo,
      descripcion,
      solicitanteNombre,
      solicitanteEmail,
      solicitanteTelefono,
      solicitanteDireccion
    } = body;

    // Validaciones
    if (!titulo || !descripcion || !solicitanteNombre) {
      return NextResponse.json(
        { error: 'Título, descripción y nombre del solicitante son requeridos' },
        { status: 400 }
      );
    }

    // Clasificación automática con NLP
    const clasificacion = clasificarPQRS(`${titulo} ${descripcion}`);
    const numeroRadicado = generarNumeroRadicado();
    const fechaLimite = calcularFechaLimite(clasificacion.tipo);

    // Crear PQRS
    const nuevoPQRS = await db.pQRS.create({
      data: {
        numeroRadicado,
        titulo,
        descripcion,
        tipo: clasificacion.tipo,
        prioridad: clasificacion.prioridad,
        estado: 'Pendiente',
        solicitanteNombre,
        solicitanteEmail: solicitanteEmail || null,
        solicitanteTelefono: solicitanteTelefono || null,
        solicitanteDireccion: solicitanteDireccion || null,
        fechaLimite,
        empresaId: user.empresaId,
        creadoPorId: user.userId,
      },
      include: {
        creadoPor: {
          select: { id: true, nombre: true, email: true }
        }
      }
    });

    return NextResponse.json({
      message: 'PQRS creado exitosamente',
      pqrs: nuevoPQRS,
      clasificacion: {
        tipo: clasificacion.tipo,
        prioridad: clasificacion.prioridad,
        confidence: clasificacion.confidence,
        keywords: clasificacion.keywords
      }
    });

  } catch (error) {
    console.error('Error al crear PQRS:', error);
    return NextResponse.json(
      { error: 'Error al crear PQRS' },
      { status: 500 }
    );
  }
}
