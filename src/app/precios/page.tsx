'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, FileText, HelpCircle } from 'lucide-react';

export default function PreciosPage() {
  const { user } = useAuth();

  const planes = [
    {
      id: 'TRIAL',
      nombre: 'GRATUITO',
      precio: '$0',
      periodo: 'Trial 30 días',
      descripcion: 'Perfecto para conocer el sistema',
      color: 'border-gray-300',
      features: [
        { text: 'Hasta 50 PQRS', included: true },
        { text: 'Clasificación automática con IA', included: true },
        { text: 'Dashboard básico', included: true },
        { text: '1 usuario', included: true },
        { text: 'Sin compromiso', included: true },
        { text: 'Soporte por email', included: false },
        { text: 'Reportes avanzados', included: false },
        { text: 'API de integración', included: false },
      ],
      popular: false,
      buttonText: user ? 'Plan Actual' : 'Comenzar Gratis',
      buttonDisabled: user?.empresa?.planType === 'TRIAL'
    },
    {
      id: 'MICRO',
      nombre: 'MICRO',
      precio: '$29,900',
      periodo: 'COP/mes',
      descripcion: 'Ideal para microempresas en crecimiento',
      color: 'border-primary',
      features: [
        { text: 'PQRS ilimitados', included: true },
        { text: 'Clasificación automática con IA', included: true },
        { text: 'Dashboard avanzado', included: true },
        { text: 'Hasta 5 usuarios', included: true },
        { text: 'Reportes mensuales', included: true },
        { text: 'Soporte prioritario', included: true },
        { text: 'Historial 12 meses', included: true },
        { text: 'API de integración', included: false },
      ],
      popular: true,
      buttonText: 'Elegir Plan',
      buttonDisabled: false
    },
    {
      id: 'ENTERPRISE',
      nombre: 'EMPRESARIAL',
      precio: '$79,900',
      periodo: 'COP/mes',
      descripcion: 'Para empresas consolidadas',
      color: 'border-gray-800',
      features: [
        { text: 'Todo lo del plan MICRO', included: true },
        { text: 'Usuarios ilimitados', included: true },
        { text: 'API de integración completa', included: true },
        { text: 'Reportes personalizados', included: true },
        { text: 'Soporte 24/7', included: true },
        { text: 'Capacitación incluida', included: true },
        { text: 'Historial ilimitado', included: true },
        { text: 'Múltiples sedes', included: true },
      ],
      popular: false,
      buttonText: 'Contactar Ventas',
      buttonDisabled: false
    }
  ];

  const faqs = [
    {
      pregunta: '¿Puedo cambiar de plan en cualquier momento?',
      respuesta: 'Sí, puedes actualizar o cambiar tu plan en cualquier momento. Los cambios se aplican inmediatamente y el valor se ajusta proporcionalmente.'
    },
    {
      pregunta: '¿Qué métodos de pago aceptan?',
      respuesta: 'Aceptamos tarjetas de crédito/débito (Visa, Mastercard, American Express), PSE, Nequi y Daviplata. También ofrecemos pago por transferencia bancaria para planes empresariales.'
    },
    {
      pregunta: '¿Hay contrato de permanencia?',
      respuesta: 'No, nuestros planes son mes a mes sin permanencia. Puedes cancelar cuando quieras y tendrás acceso hasta el final del período pagado.'
    },
    {
      pregunta: '¿Qué pasa si mi prueba gratis termina?',
      respuesta: 'Tus datos se conservan por 30 días adicionales. Puedes actualizar a un plan de pago para recuperar todo o exportar tu información.'
    },
    {
      pregunta: '¿Ofrecen descuentos por pago anual?',
      respuesta: 'Sí, ofrecemos 2 meses gratis en todos los planes con pago anual. Contacta a nuestro equipo de ventas para más información.'
    },
    {
      pregunta: '¿El sistema cumple con la normatividad colombiana?',
      respuesta: 'Sí, nuestro sistema está diseñado cumpliendo con la Ley 1755 de 2015 (Derecho de Petición) y los tiempos de respuesta establecidos por la ley colombiana.'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <FileText className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">PQRS Pro</span>
          </Link>
          <nav className="flex items-center gap-4">
            {user ? (
              <Button asChild>
                <Link href="/dashboard">Ir al Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Iniciar Sesión</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Comenzar Gratis</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        {/* Title Section */}
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            Precios en pesos colombianos
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Planes que se adaptan a tu negocio
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Sin sorpresas, sin costos ocultos. Elige el plan que mejor se adapte a las necesidades de tu microempresa.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-20">
          {planes.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative ${plan.color} ${plan.popular ? 'scale-105 shadow-xl' : ''}`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Más Popular
                </Badge>
              )}
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">{plan.nombre}</CardTitle>
                <div className="mt-4">
                  <span className="text-5xl font-bold">{plan.precio}</span>
                  <span className="text-muted-foreground"> {plan.periodo}</span>
                </div>
                <CardDescription className="mt-2">{plan.descripcion}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <CheckCircle 
                        className={`h-5 w-5 shrink-0 ${feature.included ? 'text-primary' : 'text-muted-foreground opacity-30'}`} 
                      />
                      <span className={feature.included ? '' : 'text-muted-foreground line-through opacity-50'}>
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  variant={plan.popular ? 'default' : 'outline'}
                  disabled={plan.buttonDisabled}
                  asChild={!plan.buttonDisabled}
                >
                  {plan.buttonDisabled ? (
                    <span>{plan.buttonText}</span>
                  ) : (
                    <Link href={user ? '/dashboard' : '/register'}>
                      {plan.buttonText}
                    </Link>
                  )}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-8">Comparación de características</h2>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="p-4 text-left">Característica</th>
                      <th className="p-4 text-center">GRATUITO</th>
                      <th className="p-4 text-center bg-primary/5">MICRO</th>
                      <th className="p-4 text-center">EMPRESARIAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['PQRS', '50', 'Ilimitados', 'Ilimitados'],
                      ['Usuarios', '1', '5', 'Ilimitados'],
                      ['Clasificación IA', '✓', '✓', '✓'],
                      ['Dashboard', 'Básico', 'Avanzado', 'Avanzado'],
                      ['Reportes', '-', 'Mensuales', 'Personalizados'],
                      ['Soporte', 'Email', 'Prioritario', '24/7'],
                      ['API', '-', '-', '✓'],
                      ['Historial', '30 días', '12 meses', 'Ilimitado'],
                    ].map((row, index) => (
                      <tr key={index} className="border-b last:border-0">
                        <td className="p-4 font-medium">{row[0]}</td>
                        <td className="p-4 text-center text-muted-foreground">{row[1]}</td>
                        <td className="p-4 text-center bg-primary/5">{row[2]}</td>
                        <td className="p-4 text-center text-muted-foreground">{row[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* FAQs */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Preguntas Frecuentes</h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-primary" />
                    {faq.pregunta}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{faq.respuesta}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <Card className="bg-primary text-primary-foreground inline-block">
            <CardContent className="py-8 px-12">
              <h3 className="text-2xl font-bold mb-4">¿Listo para empezar?</h3>
              <p className="mb-6 opacity-90">
                Prueba gratis por 30 días. Sin tarjeta de crédito.
              </p>
              <Button size="lg" variant="secondary" asChild>
                <Link href={user ? '/dashboard' : '/register'}>
                  {user ? 'Ir al Dashboard' : 'Comenzar Ahora'}
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              <span className="font-semibold">PQRS Pro</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © 2024 PQRS Pro. Sistema de gestión inteligente para microempresas colombianas.
            </p>
            <div className="text-sm text-muted-foreground">
              Cúcuta, Norte de Santander
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
