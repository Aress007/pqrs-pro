'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  FileText, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Plus,
  ArrowRight,
  Calendar,
  Building2,
  Users,
  LogOut,
  AlertCircle,
  Loader2
} from 'lucide-react';

interface Stats {
  total: number;
  pendientes: number;
  enProceso: number;
  resueltos: number;
}

interface PQRS {
  id: string;
  numeroRadicado: string;
  titulo: string;
  tipo: string;
  prioridad: string;
  estado: string;
  createdAt: string;
  solicitanteNombre: string;
}

export default function DashboardPage() {
  const { user, loading: authLoading, logout, checkSubscription, getToken } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({ total: 0, pendientes: 0, enProceso: 0, resueltos: 0 });
  const [recentPQRS, setRecentPQRS] = useState<PQRS[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const subscription = checkSubscription();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      const token = getToken();
      if (!token) return;

      try {
        const response = await fetch('/api/pqrs?limit=5', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setRecentPQRS(data.pqrs);
          
          // Calcular estadísticas
          const allPQRS = await fetch('/api/pqrs?limit=100', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }).then(r => r.json());
          
          if (allPQRS.pqrs) {
            const total = allPQRS.pqrs.length;
            const pendientes = allPQRS.pqrs.filter((p: PQRS) => p.estado === 'Pendiente').length;
            const enProceso = allPQRS.pqrs.filter((p: PQRS) => p.estado === 'En_Proceso').length;
            const resueltos = allPQRS.pqrs.filter((p: PQRS) => p.estado === 'Resuelto' || p.estado === 'Cerrado').length;
            
            setStats({ total, pendientes, enProceso, resueltos });
          }
        } else if (response.status === 402) {
          setError('Su período de prueba ha expirado');
        }
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, getToken]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const getEstadoBadge = (estado: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'Pendiente': 'destructive',
      'En_Proceso': 'default',
      'Resuelto': 'secondary',
      'Cerrado': 'outline'
    };
    return <Badge variant={variants[estado] || 'default'}>{estado.replace('_', ' ')}</Badge>;
  };

  const getPrioridadBadge = (prioridad: string) => {
    const colors: Record<string, string> = {
      'Alta': 'text-red-500',
      'Media': 'text-yellow-500',
      'Baja': 'text-green-500'
    };
    return <span className={`font-medium ${colors[prioridad] || ''}`}>{prioridad}</span>;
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
        {/* Trial Banner */}
        {subscription.daysRemaining !== null && subscription.daysRemaining > 0 && (
          <Alert className="mb-6 border-primary">
            <Calendar className="h-4 w-4" />
            <AlertTitle>Período de Prueba</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
              <span>
                Te quedan <strong>{subscription.daysRemaining} días</strong> de prueba gratis. 
                ¡Actualiza tu plan para continuar!
              </span>
              <Button size="sm" asChild className="ml-4">
                <Link href="/precios">Ver Planes</Link>
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Expired Banner */}
        {subscription.daysRemaining !== null && subscription.daysRemaining <= 0 && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Prueba Expirada</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
              <span>
                Tu período de prueba ha terminado. Actualiza tu plan para continuar usando el sistema.
              </span>
              <Button size="sm" variant="secondary" asChild className="ml-4">
                <Link href="/precios">Actualizar Plan</Link>
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              ¡Bienvenido, {user.nombre}!
            </h1>
            <p className="text-muted-foreground">
              Panel de control de PQRS para {user.empresa?.nombre}
            </p>
          </div>
          <Button asChild className="mt-4 md:mt-0">
            <Link href="/pqrs/nuevo">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo PQRS
            </Link>
          </Button>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total PQRS</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
              <Clock className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{stats.pendientes}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Proceso</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-500">{stats.enProceso}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resueltos</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{stats.resueltos}</div>
            </CardContent>
          </Card>
        </div>

        {/* Recent PQRS */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>PQRS Recientes</CardTitle>
              <CardDescription>Los últimos casos registrados</CardDescription>
            </div>
            <Button variant="outline" asChild>
              <Link href="/pqrs">
                Ver todos
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentPQRS.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No hay PQRS registrados aún</p>
                <Button asChild className="mt-4">
                  <Link href="/pqrs/nuevo">Crear primer PQRS</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentPQRS.map((pqrs) => (
                  <div
                    key={pqrs.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm text-muted-foreground">
                          {pqrs.numeroRadicado}
                        </span>
                        {getEstadoBadge(pqrs.estado)}
                        <Badge variant="outline">{pqrs.tipo}</Badge>
                      </div>
                      <h4 className="font-medium">{pqrs.titulo}</h4>
                      <p className="text-sm text-muted-foreground">
                        {pqrs.solicitanteNombre} • {new Date(pqrs.createdAt).toLocaleDateString('es-CO')}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm">Prioridad: {getPrioridadBadge(pqrs.prioridad)}</div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/pqrs/${pqrs.id}`}>Ver detalle</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
