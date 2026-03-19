# PQRS Pro - Sistema de Gestión Inteligente de PQRS

**Modelo de Negocio SaaS para Microempresas del Área Metropolitana de Cúcuta**

![Next.js](https://img.shields.io/badge/Next.js-16.1.3-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Prisma](https://img.shields.io/badge/Prisma-6.0-2D3748)
![License](https://img.shields.io/badge/License-MIT-green)

## 📋 Descripción del Proyecto

Sistema SaaS para la gestión inteligente de Peticiones, Quejas, Reclamos y Sugerencias (PQRS) con clasificación automática mediante procesamiento de lenguaje natural (NLP). Diseñado específicamente para microempresas colombianas, cumple con la Ley 1755 de 2015 y ofrece precios accesibles en pesos colombianos.

## 🚀 Características Principales

- **Clasificación Automática con IA**: NLP para clasificar PQRS como Petición, Queja, Reclamo o Sugerencia
- **Sistema de Suscripciones**: Trial gratuito de 30 días, planes desde $29,900 COP/mes
- **Dashboard Intuitivo**: Estadísticas en tiempo real y contador de días de prueba
- **Gestión Completa**: CRUD de PQRS con seguimiento de respuestas
- **Cumplimiento Normativo**: Generación automática de números de radicado y fechas límite según Ley 1755 de 2015
- **Diseño Responsive**: Funciona en escritorio y dispositivos móviles

## 🛠️ Stack Tecnológico

| Componente | Tecnología |
|------------|------------|
| Frontend | Next.js 16, React 18, TypeScript |
| Estilos | Tailwind CSS 4, shadcn/ui |
| Backend | Next.js API Routes |
| Base de Datos | PostgreSQL (Supabase) |
| ORM | Prisma 6 |
| Autenticación | JWT (jsonwebtoken) |
| IA/NLP | Librería Natural |

## 📁 Estructura del Proyecto

```
pqrs-pro/
├── prisma/
│   └── schema.prisma          # Modelo de base de datos
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/          # Rutas de autenticación
│   │   │   ├── pqrs/          # Rutas de PQRS
│   │   │   └── empresa/       # Estado de empresa
│   │   ├── dashboard/         # Panel principal
│   │   ├── login/             # Inicio de sesión
│   │   ├── register/          # Registro
│   │   ├── pqrs/              # Gestión de PQRS
│   │   └── precios/           # Planes y precios
│   ├── components/ui/         # Componentes shadcn/ui
│   └── lib/
│       ├── auth-context.tsx   # Contexto de autenticación
│       ├── nlp-service.ts     # Clasificador NLP
│       ├── subscription.ts    # Middleware de suscripción
│       └── db.ts              # Cliente Prisma
├── download/
│   └── PQRS_Pro_Documento_SENA.docx  # Documento SENA
└── README.md
```

## ⚙️ Instalación y Configuración

### Requisitos Previos

- Node.js 18+ o Bun 1.0+
- Git
- Cuenta en Supabase (gratuita)

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/pqrs-pro.git
cd pqrs-pro
```

2. **Instalar dependencias**
```bash
bun install
```

3. **Configurar variables de entorno**
Crear archivo `.env` con:
```env
DATABASE_URL="postgresql://usuario:password@host:5432/database"
JWT_SECRET="tu-clave-secreta-muy-segura"
```

4. **Inicializar base de datos**
```bash
bun run db:push
```

5. **Iniciar servidor de desarrollo**
```bash
bun run dev
```

## 🌐 Despliegue en Producción

### Supabase (Base de Datos)

1. Crear cuenta en [supabase.com](https://supabase.com)
2. Crear nuevo proyecto (seleccionar región us-east-1)
3. Ir a Settings > Database y copiar Connection String
4. Agregar URL a variables de entorno

### Vercel o Netlify (Hosting)

1. Conectar repositorio de GitHub
2. Configurar:
   - Build Command: `bun run build`
   - Output Directory: `.next`
3. Agregar variables de entorno:
   - `DATABASE_URL`
   - `JWT_SECRET`
4. Desplegar

### Subir a GitHub

```bash
git init
git add .
git commit -m "Proyecto SaaS PQRS completo"
git branch -M main
git remote add origin https://github.com/tu-usuario/pqrs-pro.git
git push -u origin main
```

## 📊 Planes y Precios

| Plan | Precio | PQRS | Usuarios | Soporte |
|------|--------|------|----------|---------|
| GRATUITO | $0 COP (30 días) | 50 | 1 | Email |
| MICRO | $29,900 COP/mes | Ilimitados | 5 | Prioritario |
| EMPRESARIAL | $79,900 COP/mes | Ilimitados | Ilimitados | 24/7 |

## 📚 Documentación SENA

El documento completo para la Etapa Productiva SENA se encuentra en:
```
/download/PQRS_Pro_Documento_SENA.docx
```

Incluye:
- Portada y Tabla de Contenido
- Planteamiento del Problema
- Justificación (Técnica, Social, Económica)
- Objetivos (General y Específicos)
- Plan de Trabajo SCRUM (3 Sprints)
- Plan de Negocio (Lean Canvas, Precios, Sostenibilidad)
- MVP y Arquitectura
- Manuales Técnicos
- Plan de Despliegue
- Guión de Sustentación

## 🔐 Rutas del Sistema

| Ruta | Descripción | Acceso |
|------|-------------|--------|
| `/` | Landing Page | Público |
| `/login` | Inicio de sesión | Público |
| `/register` | Registro de empresa | Público |
| `/precios` | Planes y precios | Público |
| `/dashboard` | Panel principal | Protegido |
| `/pqrs` | Lista de PQRS | Protegido |
| `/pqrs/nuevo` | Crear PQRS | Protegido |
| `/pqrs/[id]` | Detalle de PQRS | Protegido |

## 🧪 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar empresa y usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual

### PQRS
- `GET /api/pqrs` - Listar PQRS (con filtros)
- `POST /api/pqrs` - Crear nuevo PQRS
- `GET /api/pqrs/[id]` - Obtener PQRS específico
- `PUT /api/pqrs/[id]` - Actualizar PQRS
- `DELETE /api/pqrs/[id]` - Eliminar PQRS
- `POST /api/pqrs/[id]/respuestas` - Agregar respuesta

### Empresa
- `GET /api/empresa/status` - Estado de suscripción

## 📝 Scripts Disponibles

```bash
bun run dev       # Servidor de desarrollo
bun run build     # Build de producción
bun run lint      # Verificar código
bun run db:push   # Sincronizar base de datos
```

## 👥 Autor

Proyecto desarrollado como Etapa Productiva SENA - Modalidad I+D+i

## 📄 Licencia

MIT License - Ver archivo [LICENSE](LICENSE) para más detalles.

---

**Desarrollado con ❤️ para microempresas del Área Metropolitana de Cúcuta, Colombia**
