# CÓDIGO FUENTE COMPLETO - PQRS Pro

## Sistema SaaS para Gestión Inteligente de PQRS

---

## 📁 ESTRUCTURA DE ARCHIVOS PRINCIPALES

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   ├── register/route.ts
│   │   │   └── me/route.ts
│   │   ├── pqrs/
│   │   │   ├── route.ts
│   │   │   ├── [id]/route.ts
│   │   │   └── [id]/respuestas/route.ts
│   │   └── empresa/status/route.ts
│   ├── dashboard/page.tsx
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── pqrs/
│   │   ├── page.tsx
│   │   ├── nuevo/page.tsx
│   │   └── [id]/page.tsx
│   ├── precios/page.tsx
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── auth-context.tsx
│   ├── auth.ts
│   ├── db.ts
│   ├── nlp-service.ts
│   ├── subscription.ts
│   └── subscription-middleware.ts
└── components/ui/ (shadcn/ui components)
```

---

## 🔐 AUTENTICACIÓN Y SUSCRIPCIÓN

### src/lib/subscription.ts

```typescript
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

  // Verificar trial (30 días)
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
      { status: 402 } // Payment Required
    );
  }

  return { user, subscription };
}
```

---

## 🤖 SERVICIO NLP (Clasificación IA)

### src/lib/nlp-service.ts

```typescript
export type TipoPQRS = 'Peticion' | 'Queja' | 'Reclamo' | 'Sugerencia';
export type Prioridad = 'Alta' | 'Media' | 'Baja';

export interface ClasificacionResult {
  tipo: TipoPQRS;
  prioridad: Prioridad;
  confidence: number;
  keywords: string[];
}

// Palabras clave para clasificación
const KEYWORDS_PETICION = [
  'solicito', 'solicitud', 'requiero', 'necesito', 'pido', 'petición',
  'información', 'consulta', 'deseo saber', 'quiero obtener'
];

const KEYWORDS_QUEJA = [
  'queja', 'quejo', 'molesto', 'inconforme', 'insatisfecho',
  'mal servicio', 'pésimo', 'terrible', 'desastre'
];

const KEYWORDS_RECLAMO = [
  'reclamo', 'reclamación', 'devolución', 'reembolso', 'dinero',
  'factura', 'cobro', 'error', 'falla', 'defecto', 'daño'
];

const KEYWORDS_SUGERENCIA = [
  'sugerencia', 'sugiero', 'propongo', 'propuesta', 'idea', 'mejora'
];

const KEYWORDS_PRIORIDAD_ALTA = [
  'urgente', 'urgencia', 'inmediato', 'ya', 'emergencia', 'crítico'
];

// Jerga local colombiana
const JERGA_LOCAL = {
  urgente: ['¡ya pues!', 'de una', 'rápido pues', 'con toda'],
  queja: ['qué rabia', 'qué pena', 'no puede ser'],
  solicitud: ['me colabora', 'me hace el favor', 'porfa']
};

export function clasificarPQRS(texto: string): ClasificacionResult {
  const textoLower = texto.toLowerCase();
  
  const scores = {
    Peticion: contarCoincidencias(textoLower, KEYWORDS_PETICION),
    Queja: contarCoincidencias(textoLower, KEYWORDS_QUEJA),
    Reclamo: contarCoincidencias(textoLower, KEYWORDS_RECLAMO),
    Sugerencia: contarCoincidencias(textoLower, KEYWORDS_SUGERENCIA)
  };

  scores.Queja += contarCoincidencias(textoLower, JERGA_LOCAL.queja) * 0.5;
  scores.Peticion += contarCoincidencias(textoLower, JERGA_LOCAL.solicitud) * 0.5;

  let tipo: TipoPQRS = 'Peticion';
  let maxScore = scores.Peticion;
  
  for (const [key, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      tipo = key as TipoPQRS;
    }
  }

  const prioridadScore = contarCoincidencias(textoLower, KEYWORDS_PRIORIDAD_ALTA) +
    contarCoincidencias(textoLower, JERGA_LOCAL.urgente);
  
  let prioridad: Prioridad = 'Media';
  if (prioridadScore >= 3) {
    prioridad = 'Alta';
  } else if (prioridadScore === 0 && maxScore < 2) {
    prioridad = 'Baja';
  }

  const confidence = Math.min(95, Math.round((maxScore / 5) * 100));

  return { tipo, prioridad, confidence: Math.max(50, confidence), keywords: [] };
}

function contarCoincidencias(texto: string, keywords: string[]): number {
  return keywords.filter(k => texto.includes(k.toLowerCase())).length;
}

export function generarNumeroRadicado(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `PQRS-${year}-${random}`;
}

export function calcularFechaLimite(tipo: TipoPQRS): Date {
  const hoy = new Date();
  const dias = tipo === 'Sugerencia' ? 30 : 15;
  const fechaLimite = new Date(hoy);
  fechaLimite.setDate(fechaLimite.getDate() + dias + Math.floor(dias * 0.4));
  return fechaLimite;
}
```

---

## 🌐 API ROUTES

### POST /api/auth/register - Registro de Empresa

```typescript
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '@/lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'pqrs-pro-secret-key-2024';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { empresa, usuario } = body;

  // Validaciones
  if (!empresa?.nombre || !empresa?.nit || !empresa?.email) {
    return NextResponse.json({ error: 'Datos de empresa incompletos' }, { status: 400 });
  }

  // Verificar si ya existe
  const empresaExistente = await db.empresa.findFirst({
    where: { OR: [{ nit: empresa.nit }, { email: empresa.email }] }
  });

  if (empresaExistente) {
    return NextResponse.json({ error: 'Ya existe una empresa con este NIT o email' }, { status: 400 });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(usuario.password, 10);

  // Trial 30 días
  const trialEndDate = new Date();
  trialEndDate.setDate(trialEndDate.getDate() + 30);

  // Crear empresa y usuario admin
  const nuevaEmpresa = await db.empresa.create({
    data: {
      nombre: empresa.nombre,
      nit: empresa.nit,
      email: empresa.email,
      planType: 'TRIAL',
      trialEndDate,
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
    include: { usuarios: true }
  });

  const token = jwt.sign(
    { userId: nuevaEmpresa.usuarios[0].id, empresaId: nuevaEmpresa.id },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  return NextResponse.json({ token, user: nuevaEmpresa.usuarios[0] });
}
```

### POST /api/pqrs - Crear PQRS con Clasificación IA

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken, checkSubscription } from '@/lib/subscription';
import { clasificarPQRS, generarNumeroRadicado, calcularFechaLimite } from '@/lib/nlp-service';

export async function POST(request: NextRequest) {
  const user = await verifyToken(request);
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const subscription = await checkSubscription(user.empresaId);
  if (subscription.isExpired) {
    return NextResponse.json({ error: 'Trial expirado' }, { status: 402 });
  }

  const body = await request.json();
  const { titulo, descripcion, solicitanteNombre } = body;

  // Clasificación automática con IA
  const clasificacion = clasificarPQRS(`${titulo} ${descripcion}`);
  const numeroRadicado = generarNumeroRadicado();
  const fechaLimite = calcularFechaLimite(clasificacion.tipo);

  const nuevoPQRS = await db.pQRS.create({
    data: {
      numeroRadicado,
      titulo,
      descripcion,
      tipo: clasificacion.tipo,
      prioridad: clasificacion.prioridad,
      estado: 'Pendiente',
      solicitanteNombre,
      fechaLimite,
      empresaId: user.empresaId,
      creadoPorId: user.userId,
    }
  });

  return NextResponse.json({
    pqrs: nuevoPQRS,
    clasificacion
  });
}
```

---

## 🎨 FRONTEND - PÁGINAS PRINCIPALES

### Dashboard con contador de Trial

```tsx
'use client';

import { useAuth } from '@/lib/auth-context';
import { Card, CardContent } from '@/components/ui/card';
import { Alert } from '@/components/ui/alert';

export default function DashboardPage() {
  const { user, checkSubscription } = useAuth();
  const subscription = checkSubscription();

  return (
    <div className="min-h-screen p-8">
      {/* Banner de Trial */}
      {subscription.daysRemaining !== null && subscription.daysRemaining > 0 && (
        <Alert className="mb-6">
          Te quedan <strong>{subscription.daysRemaining} días</strong> de prueba gratis.
        </Alert>
      )}

      {/* Banner de Trial Expirado */}
      {subscription.daysRemaining !== null && subscription.daysRemaining <= 0 && (
        <Alert variant="destructive" className="mb-6">
          Tu período de prueba ha terminado. ¡Actualiza tu plan!
        </Alert>
      )}

      <h1 className="text-3xl font-bold">Bienvenido, {user?.nombre}</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mt-8">
        <Card><CardContent className="pt-6">Total PQRS: 0</CardContent></Card>
        <Card><CardContent className="pt-6">Pendientes: 0</CardContent></Card>
        <Card><CardContent className="pt-6">En Proceso: 0</CardContent></Card>
        <Card><CardContent className="pt-6">Resueltos: 0</CardContent></Card>
      </div>
    </div>
  );
}
```

### Página de Precios (Planes COP)

```tsx
'use client';

export default function PreciosPage() {
  const planes = [
    { nombre: 'GRATUITO', precio: '$0', periodo: 'Trial 30 días', pqrs: 50 },
    { nombre: 'MICRO', precio: '$29,900', periodo: 'COP/mes', pqrs: 'Ilimitados' },
    { nombre: 'EMPRESARIAL', precio: '$79,900', periodo: 'COP/mes', pqrs: 'Ilimitados' }
  ];

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-4xl font-bold text-center mb-8">Planes y Precios</h1>
      
      <div className="grid grid-cols-3 gap-8 max-w-5xl mx-auto">
        {planes.map((plan) => (
          <div key={plan.nombre} className="border rounded-lg p-6 text-center">
            <h2 className="text-2xl font-bold">{plan.nombre}</h2>
            <p className="text-4xl font-bold mt-4">{plan.precio}</p>
            <p className="text-gray-500">{plan.periodo}</p>
            <p className="mt-4">PQRS: {plan.pqrs}</p>
            <button className="mt-6 w-full bg-blue-600 text-white py-2 rounded">
              Elegir Plan
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 🚀 COMANDOS DE INSTALACIÓN Y DESPLIEGUE

### Instalación Local

```bash
# Clonar repositorio
git clone https://github.com/usuario/pqrs-pro.git
cd pqrs-pro

# Instalar dependencias
bun install

# Configurar variables de entorno
echo 'DATABASE_URL="file:./db/custom.db"' > .env
echo 'JWT_SECRET="tu-clave-secreta-segura"' >> .env

# Sincronizar base de datos
bun run db:push

# Iniciar servidor
bun run dev
```

### Despliegue en Supabase + Netlify

```bash
# 1. Crear proyecto en Supabase
# 2. Copiar DATABASE_URL de Settings > Database

# 3. Variables de entorno en Netlify:
DATABASE_URL=postgresql://...
JWT_SECRET=tu-clave-secreta

# 4. Build settings:
# Build command: bun run build
# Publish directory: .next
```

### Subir a GitHub

```bash
git init
git add .
git commit -m "Proyecto SaaS PQRS completo"
git branch -M main
git remote add origin https://github.com/usuario/pqrs-pro.git
git push -u origin main
```

---

## 📊 PLANES Y PRECIOS

| Plan | Precio (COP) | PQRS | Usuarios | Soporte |
|------|-------------|------|----------|---------|
| GRATUITO | $0 (30 días) | 50 | 1 | Email |
| MICRO | $29,900/mes | Ilimitados | 5 | Prioritario |
| EMPRESARIAL | $79,900/mes | Ilimitados | Ilimitados | 24/7 |

---

## ✅ FUNCIONALIDADES IMPLEMENTADAS

1. ✅ Registro de empresas con Trial de 30 días automático
2. ✅ Autenticación JWT con middleware de protección
3. ✅ Clasificación automática de PQRS con NLP (IA)
4. ✅ Detección de prioridad basada en keywords
5. ✅ Generación automática de número de radicado
6. ✅ Cálculo de fecha límite según Ley 1755 de 2015
7. ✅ Dashboard con contador de días de trial
8. ✅ Middleware que retorna 402 cuando trial expira
9. ✅ Página de precios con planes en COP
10. ✅ Sistema de respuestas para seguimiento de casos

---

## 📄 ARCHIVOS GENERADOS

- `/download/PQRS_Pro_Documento_SENA.docx` - Documento completo para SENA
- `/download/CODIGO_FUENTE_COMPLETO.md` - Este archivo

---

**Desarrollado para microempresas del Área Metropolitana de Cúcuta, Colombia**
