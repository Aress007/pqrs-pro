'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, 
  ArrowLeft, 
  LogOut, 
  Loader2,
  User,
  Calendar,
  Clock,
  Sparkles,
  MessageSquare,
  Send,
  Trash2
} from 'lucide-react';

interface PQRS {
  id: string;
  numeroRadicado: string;
  titulo: string;
  descripcion: string;
  tipo: string;
  prioridad: string;
  estado: string;
  fechaRecepcion: string;
  fechaLimite: string | null;
  fechaResolucion: string | null;
  solicitanteNombre: string;
  solicitanteEmail: string | null;
  solicitanteTelefono: string | null;
  solicitanteDireccion: string | null;
  creadoPor: { id: string; nombre: string; email: string };
  asignadoA: { id: string; nombre: string; email: string } | null;
  respuestas: {
    id: string;
    contenido: string;
    createdAt: string;
    usuario: { id: string; nombre: string };
  }[];
}

export default function PQRSDetailPage() {
  const { user, loading: authLoading, logout, getToken } = useAuth();
  const router = useRouter();
  const params = useParams();
  const pqrsId = params.id as string;
  
  const [pqrs, setPqrs] = useState<PQRS | null>(null);
  const [loading, setLoading] = useState(true);
  const [respuesta, setRespuesta] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchPQRS = async () => {
      if (!user || !pqrsId) return;
      
      const token = getToken();
      if (!token) return;

      try {
        const response = await fetch(`/api/pqrs/${pqrsId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setPqrs(data.pqrs);
        } else if (response.status === 404) {
          router.push('/pqrs');
        }
      } catch (err) {
        console.error('Error fetching PQRS:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPQRS();
  }, [user, pqrsId, getToken, router]);

  const handleEstadoChange = async (nuevoEstado: string) => {
    if (!pqrs || !user) return;
    
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`/api/pqrs/${pqrs.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (response.ok) {
        const data = await response.json();
        setPqrs({ ...pqrs, estado: data.pqrs.estado, fechaResolucion: data.pqrs.fechaResolucion });
      }
    } catch (err) {
      console.error('Error updating estado:', err);
    }
  };

  const handleAgregarRespuesta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pqrs || !respuesta.trim() || !user) return;
    
    const token = getToken();
    if (!token) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await fetch(`/api/pqrs/${pqrs.id}/respuestas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ contenido: respuesta })
      });

      if (response.ok) {
        const data = await response.json();
        setPqrs({ 
          ...pqrs, 
          respuestas: [...pqrs.respuestas, data.respuesta] 
        });
        setRespuesta('');
      } else {
        setError('Error al agregar respuesta');
      }
    } catch (err) {
      setError('Error al agregar respuesta');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEliminar = async () => {
    if (!pqrs || !confirm('¿Está seguro de eliminar este PQRS? Esta acción no se puede deshacer.')) return;
    
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`/api/pqrs/${pqrs.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        router.push('/pqrs');
      }
    } catch (err) {
      console.error('Error deleting PQRS:', err);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !pqrs) return null;

  const getEstadoBadge = (estado: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'Pendiente': 'destructive',
      'En_Proceso': 'default',
      'Resuelto': 'secondary',
      'Cerrado': 'outline'
    };
    return <Badge variant={variants[estado] || 'default'} className="text-sm">{estado.replace('_', ' ')}</Badge>;
  };

  const getPrioridadBadge = (prioridad: string) => {
    const colors: Record<string, string> = {
      'Alta': 'bg-red-100 text-red-700',
      'Media': 'bg-yellow-100 text-yellow-700',
      'Baja': 'bg-green-100 text-green-700'
    };
    return <span className={`px-2 py-1 rounded text-sm font-medium ${colors[prioridad]}`}>{prioridad}</span>;
  };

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

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Header Card */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-mono text-sm text-muted-foreground mb-2">
                      {pqrs.numeroRadicado}
                    </p>
                    <CardTitle className="text-2xl">{pqrs.titulo}</CardTitle>
                  </div>
                  <div className="flex gap-2">
                    {getEstadoBadge(pqrs.estado)}
                    <Badge variant="outline">{pqrs.tipo}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span>Clasificación IA</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(pqrs.fechaRecepcion).toLocaleDateString('es-CO')}</span>
                  </div>
                  {pqrs.fechaLimite && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>Límite: {new Date(pqrs.fechaLimite).toLocaleDateString('es-CO')}</span>
                    </div>
                  )}
                </div>
                
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Descripción</h4>
                  <p className="whitespace-pre-wrap">{pqrs.descripcion}</p>
                </div>
              </CardContent>
            </Card>

            {/* Respuestas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Respuestas ({pqrs.respuestas.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Add Response Form */}
                <form onSubmit={handleAgregarRespuesta} className="mb-6">
                  {error && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="respuesta">Agregar Respuesta</Label>
                    <Textarea
                      id="respuesta"
                      value={respuesta}
                      onChange={(e) => setRespuesta(e.target.value)}
                      placeholder="Escribe tu respuesta..."
                      rows={3}
                      disabled={submitting}
                    />
                  </div>
                  <Button type="submit" className="mt-2" disabled={submitting || !respuesta.trim()}>
                    <Send className="h-4 w-4 mr-2" />
                    Enviar Respuesta
                  </Button>
                </form>

                {/* Response List */}
                {pqrs.respuestas.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    No hay respuestas aún
                  </p>
                ) : (
                  <div className="space-y-4">
                    {pqrs.respuestas.map((resp) => (
                      <div key={resp.id} className="border-l-2 border-primary pl-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                          <span className="font-medium">{resp.usuario.nombre}</span>
                          <span>•</span>
                          <span>{new Date(resp.createdAt).toLocaleString('es-CO')}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{resp.contenido}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Acciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Cambiar Estado</Label>
                  <Select value={pqrs.estado} onValueChange={handleEstadoChange}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pendiente">Pendiente</SelectItem>
                      <SelectItem value="En_Proceso">En Proceso</SelectItem>
                      <SelectItem value="Resuelto">Resuelto</SelectItem>
                      <SelectItem value="Cerrado">Cerrado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button variant="destructive" className="w-full" onClick={handleEliminar}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Eliminar PQRS
                </Button>
              </CardContent>
            </Card>

            {/* Solicitante */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Solicitante
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Nombre:</span>
                  <p className="font-medium">{pqrs.solicitanteNombre}</p>
                </div>
                {pqrs.solicitanteEmail && (
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <p>{pqrs.solicitanteEmail}</p>
                  </div>
                )}
                {pqrs.solicitanteTelefono && (
                  <div>
                    <span className="text-muted-foreground">Teléfono:</span>
                    <p>{pqrs.solicitanteTelefono}</p>
                  </div>
                )}
                {pqrs.solicitanteDireccion && (
                  <div>
                    <span className="text-muted-foreground">Dirección:</span>
                    <p>{pqrs.solicitanteDireccion}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Clasificación */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Clasificación</CardTitle>
                <CardDescription>Detectada automáticamente</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Tipo:</span>
                  <Badge variant="outline">{pqrs.tipo}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Prioridad:</span>
                  {getPrioridadBadge(pqrs.prioridad)}
                </div>
              </CardContent>
            </Card>

            {/* Interno */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Información Interna</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Creado por:</span>
                  <p>{pqrs.creadoPor.nombre}</p>
                </div>
                {pqrs.asignadoA && (
                  <div>
                    <span className="text-muted-foreground">Asignado a:</span>
                    <p>{pqrs.asignadoA.nombre}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
