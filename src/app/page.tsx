'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Brain, 
  Clock, 
  BarChart3, 
  Shield, 
  Zap,
  CheckCircle,
  ArrowRight,
  Users,
  Building2,
  TrendingUp
} from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();

  const features = [
    {
      icon: Brain,
      title: 'Clasificación Automática con IA',
      description: 'Nuestro sistema de NLP clasifica automáticamente tus PQRS como Peticiones, Quejas, Reclamos o Sugerencias.',
    },
    {
      icon: Clock,
      title: 'Seguimiento en Tiempo Real',
      description: 'Monitorea el estado de cada caso desde su recepción hasta su resolución.',
    },
    {
      icon: BarChart3,
      title: 'Estadísticas y Reportes',
      description: 'Visualiza métricas clave para tomar decisiones informadas en tu negocio.',
    },
    {
      icon: Shield,
      title: 'Seguro y Confiable',
      description: 'Tus datos están protegidos con los más altos estándares de seguridad.',
    },
    {
      icon: Zap,
      title: 'Rápido y Eficiente',
      description: 'Optimiza tus tiempos de respuesta y mejora la satisfacción de tus clientes.',
    },
    {
      icon: Users,
      title: 'Gestión de Equipo',
      description: 'Asigna casos a miembros de tu equipo y controla su carga de trabajo.',
    },
  ];

  const plans = [
    {
      name: 'GRATUITO',
      price: '$0',
      period: 'Trial 30 días',
      description: 'Perfecto para conocer el sistema',
      features: [
        'Hasta 50 PQRS',
        'Clasificación automática',
        'Dashboard básico',
        '1 usuario',
        'Sin compromiso',
      ],
      popular: false,
    },
    {
      name: 'MICRO',
      price: '$29,900',
      period: 'COP/mes',
      description: 'Ideal para microempresas',
      features: [
        'PQRS ilimitados',
        'Clasificación automática',
        'Dashboard avanzado',
        'Hasta 5 usuarios',
        'Reportes mensuales',
        'Soporte prioritario',
      ],
      popular: true,
    },
    {
      name: 'EMPRESARIAL',
      price: '$79,900',
      period: 'COP/mes',
      description: 'Para empresas en crecimiento',
      features: [
        'Todo lo de MICRO',
        'Usuarios ilimitados',
        'API de integración',
        'Reportes personalizados',
        'Soporte 24/7',
        'Capacitación incluida',
      ],
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <FileText className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">PQRS Pro</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/precios" className="text-muted-foreground hover:text-foreground transition-colors">
              Precios
            </Link>
            {user ? (
              <Button asChild>
                <Link href="/dashboard">Ir al Dashboard</Link>
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" asChild>
                  <Link href="/login">Iniciar Sesión</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Comenzar Gratis</Link>
                </Button>
              </div>
            )}
          </nav>
          <div className="md:hidden">
            {user ? (
              <Button asChild size="sm">
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <Button asChild size="sm">
                <Link href="/register">Comenzar</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center">
          <Badge variant="secondary" className="mb-4">
            🇨🇴 Hecho para microempresas colombianas
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Gestión Inteligente de{' '}
            <span className="text-primary">PQRS</span>{' '}
            para tu Negocio
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Sistema SaaS con clasificación automática por inteligencia artificial. 
            Optimiza la atención de Peticiones, Quejas, Reclamos y Sugerencias en tu microempresa.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <Button size="lg" asChild>
                <Link href="/dashboard">
                  Ir al Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button size="lg" asChild>
                  <Link href="/register">
                    Comenzar Gratis - 30 Días
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/precios">Ver Planes</Link>
                </Button>
              </>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Sin tarjeta de crédito • Configuración en 2 minutos
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          <Card className="text-center">
            <CardContent className="pt-6">
              <Building2 className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-3xl font-bold">100+</div>
              <div className="text-sm text-muted-foreground">Empresas Activas</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <FileText className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-3xl font-bold">5,000+</div>
              <div className="text-sm text-muted-foreground">PQRS Procesados</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-3xl font-bold">95%</div>
              <div className="text-sm text-muted-foreground">Precisión NLP</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <Clock className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-3xl font-bold">48h</div>
              <div className="text-sm text-muted-foreground">Tiempo de Respuesta</div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Todo lo que necesitas para gestionar PQRS</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Herramientas poderosas diseñadas específicamente para microempresas en Cúcuta y toda Colombia.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="h-full hover:shadow-lg transition-shadow">
              <CardHeader>
                <feature.icon className="h-10 w-10 text-primary mb-2" />
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="container mx-auto px-4 py-16 bg-muted/30 -mx-4 md:-mx-8 px-4 md:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Planes que se adaptan a tu negocio</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Precios en pesos colombianos, sin sorpresas ni costos ocultos.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <Card 
              key={index} 
              className={`h-full relative ${plan.popular ? 'border-primary shadow-lg scale-105' : ''}`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Más Popular
                </Badge>
              )}
              <CardHeader className="text-center">
                <CardTitle>{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground"> {plan.period}</span>
                </div>
                <CardDescription className="mt-2">{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                {user ? (
                  <Button 
                    className="w-full mt-6" 
                    variant={plan.popular ? 'default' : 'outline'}
                    disabled
                  >
                    Plan Actual
                  </Button>
                ) : (
                  <Button 
                    className="w-full mt-6" 
                    variant={plan.popular ? 'default' : 'outline'}
                    asChild
                  >
                    <Link href="/register">
                      {plan.name === 'GRATUITO' ? 'Comenzar Gratis' : 'Elegir Plan'}
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center mt-8">
          <Button variant="link" asChild>
            <Link href="/precios">Ver detalles completos de planes →</Link>
          </Button>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="py-12 text-center">
            <h2 className="text-3xl font-bold mb-4">
              ¿Listo para transformar la gestión de PQRS en tu empresa?
            </h2>
            <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
              Únete a más de 100 microempresas en Cúcuta que ya optimizaron su atención al cliente.
            </p>
            {user ? (
              <Button size="lg" variant="secondary" asChild>
                <Link href="/dashboard">Ir al Dashboard</Link>
              </Button>
            ) : (
              <Button size="lg" variant="secondary" asChild>
                <Link href="/register">
                  Comenzar Mi Prueba Gratis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              <span className="font-semibold">PQRS Pro</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © 2024 PQRS Pro. Sistema de gestión inteligente para microempresas colombianas.
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>Cúcuta, Norte de Santander, Colombia</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
