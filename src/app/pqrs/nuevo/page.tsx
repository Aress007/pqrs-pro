'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  ArrowLeft, 
  Loader2, 
  Sparkles,
  CheckCircle,
  LogOut
} from 'lucide-react';

interface ClasificacionResult {
  tipo: string;
  prioridad: string;
  confidence: number;
  keywords: string[];
}

export default function NuevoPQRSPage() {
  const { user, loading: authLoading, logout, getToken } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [clasificacion, setClasificacion] = useState<ClasificacionResult | null>(null);
  const [numeroRadicado, setNumeroRadicado] = useState('');
  
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    solicitanteNombre: '',
    solicitanteEmail: '',
    solicitanteTelefono: '',
    solicitanteDireccion: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const token = getToken();
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const response = await fetch('/api/pqrs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 402) {
          router.push('/precios');
          return;
        }
        throw new Error(data.error || 'Error al crear PQRS');
      }

      setNumeroRadicado(data.pqrs.numeroRadicado);
      setClasificacion(data.clasificacion);
      setSuccess(true);

      // Redirigir después de 3 segundos
      setTimeout(() => {
        router.push('/pqrs');
      }, 3000);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">¡PQRS Creado!</h2>
            <p className="text-muted-foreground mb-4">
              Número de radicado: <strong className="font-mono">{numeroRadicado}</strong>
            </p>
            
            {clasificacion && (
              <div className="bg-muted p-4 rounded-lg mb-4 text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">Clasificación Automática</span>
                </div>
                <div className="space-y-1 text-sm">
                  <p>Tipo: <Badge variant="outline">{clasificacion.tipo}</Badge></p>
                  <p>Prioridad: <Badge variant="outline">{clasificacion.prioridad}</Badge></p>
                  <p>Confianza: {clasificacion.confidence}%</p>
                </div>
              </div>
            )}
            
            <p className="text-sm text-muted-foreground">
              Serás redirigido a la lista de PQRS en unos segundos...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <FileText className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">PQRS Pro</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden md:block">
              {user.empresa?.nombre}
            </span>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4 mr-2" />
              Salir
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/pqrs">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a PQRS
          </Link>
        </Button>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Registrar Nuevo PQRS</CardTitle>
            <CardDescription>
              Complete la información del caso. El sistema clasificará automáticamente el tipo y prioridad.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Información del PQRS */}
              <div className="space-y-4">
                <h3 className="font-semibold">Información del Caso</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="titulo">Título / Asunto *</Label>
                  <Input
                    id="titulo"
                    name="titulo"
                    placeholder="Ej: Solicitud de devolución de dinero"
                    value={formData.titulo}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="descripcion">Descripción Detallada *</Label>
                  <Textarea
                    id="descripcion"
                    name="descripcion"
                    placeholder="Describa detalladamente el caso..."
                    value={formData.descripcion}
                    onChange={handleChange}
                    rows={5}
                    required
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground">
                    Incluya todos los detalles relevantes para una mejor clasificación automática.
                  </p>
                </div>
              </div>

              {/* Información del Solicitante */}
              <div className="space-y-4">
                <h3 className="font-semibold">Información del Solicitante</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="solicitanteNombre">Nombre Completo *</Label>
                  <Input
                    id="solicitanteNombre"
                    name="solicitanteNombre"
                    placeholder="Nombre del solicitante"
                    value={formData.solicitanteNombre}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="solicitanteEmail">Email</Label>
                    <Input
                      id="solicitanteEmail"
                      name="solicitanteEmail"
                      type="email"
                      placeholder="correo@ejemplo.com"
                      value={formData.solicitanteEmail}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="solicitanteTelefono">Teléfono</Label>
                    <Input
                      id="solicitanteTelefono"
                      name="solicitanteTelefono"
                      placeholder="3181234567"
                      value={formData.solicitanteTelefono}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="solicitanteDireccion">Dirección</Label>
                  <Input
                    id="solicitanteDireccion"
                    name="solicitanteDireccion"
                    placeholder="Calle 10 # 5-23, Cúcuta"
                    value={formData.solicitanteDireccion}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <Button type="button" variant="outline" asChild className="flex-1">
                  <Link href="/pqrs">Cancelar</Link>
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Registrando...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Registrar PQRS
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </form>
        </Card>
      </main>
    </div>
  );
}
