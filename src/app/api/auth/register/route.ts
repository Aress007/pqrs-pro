import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '@/lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'pqrs-pro-secret-key-2024';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { empresa, usuario } = body;

    // Validaciones
    if (!empresa?.nombre || !empresa?.nit || !empresa?.email) {
      return NextResponse.json(
        { error: 'Datos de empresa incompletos' },
        { status: 400 }
      );
    }

    if (!usuario?.nombre || !usuario?.email || !usuario?.password) {
      return NextResponse.json(
        { error: 'Datos de usuario incompletos' },
        { status: 400 }
      );
    }

    // Verificar si ya existe la empresa
    const empresaExistente = await db.empresa.findFirst({
      where: {
        OR: [
          { nit: empresa.nit },
          { email: empresa.email }
        ]
      }
    });

    if (empresaExistente) {
      return NextResponse.json(
        { error: 'Ya existe una empresa con este NIT o email' },
        { status: 400 }
      );
    }

    // Verificar si ya existe el usuario
    const usuarioExistente = await db.usuario.findUnique({
      where: { email: usuario.email }
    });

    if (usuarioExistente) {
      return NextResponse.json(
        { error: 'Ya existe un usuario con este email' },
        { status: 400 }
      );
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(usuario.password, 10);

    // Calcular fecha de fin de trial (30 días)
    const trialEndDate = new Date();
    trialEndDate.setDate(trialEndDate.getDate() + 30);

    // Crear empresa y usuario administrador
    const nuevaEmpresa = await db.empresa.create({
      data: {
        nombre: empresa.nombre,
        nit: empresa.nit,
        email: empresa.email,
        telefono: empresa.telefono || null,
        direccion: empresa.direccion || null,
        ciudad: 'Cúcuta',
        departamento: 'Norte de Santander',
        planType: 'TRIAL',
        trialEndDate: trialEndDate,
        isActive: true,
        usuarios: {
          create: {
            email: usuario.email,
            password: hashedPassword,
            nombre: usuario.nombre,
            rol: 'Admin',
            activo: true
          }
        }
      },
      include: {
        usuarios: true
      }
    });

    const adminUser = nuevaEmpresa.usuarios[0];

    // Generar token JWT
    const token = jwt.sign(
      {
        userId: adminUser.id,
        empresaId: nuevaEmpresa.id,
        email: adminUser.email,
        rol: adminUser.rol
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return NextResponse.json({
      message: 'Registro exitoso',
      token,
      user: {
        id: adminUser.id,
        email: adminUser.email,
        nombre: adminUser.nombre,
        rol: adminUser.rol,
        empresaId: nuevaEmpresa.id,
        empresa: {
          id: nuevaEmpresa.id,
          nombre: nuevaEmpresa.nombre,
          nit: nuevaEmpresa.nit,
          planType: nuevaEmpresa.planType,
          trialEndDate: nuevaEmpresa.trialEndDate,
          isActive: nuevaEmpresa.isActive
        }
      }
    });

  } catch (error) {
    console.error('Error en registro:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
