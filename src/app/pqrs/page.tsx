'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  ArrowLeft,
  LogOut,
  Loader2
} from 'lucide-react';

interface PQRS {
  id: string;
  numeroRadicado: string;
  titulo: string;
  tipo: string;
  prioridad: string;
  estado: string;
  createdAt: string;
  solicitanteNombre: string;
  _count?: { respuestas: number };
}

export default function PQRSListPage() {
  const { user, loading: authLoading, logout, getToken } = useAuth();
  const router = useRouter();
  const [pqrs, setPqrs] = useState<PQRS[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState('all');
  const [filterTipo, setFilterTipo] = useState('all');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchPQRS = async () => {
      if (!user) return;
      
      const token = getToken();
      if (!token) return;

      try {
        const params = new URLSearchParams();
        if (filterEstado !== 'all') params.append('estado', filterEstado);
        if (filterTipo !== 'all') params.append('tipo', filterTipo);
        
        const response = await fetch(`/api/pqrs?${params.toString()}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setPqrs(data.pqrs);
        } else if (response.status === 402) {
          router.push('/precios');
        }
      } catch (err) {
        console.error('Error fetching PQRS:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPQRS();
  }, [user, getToken, filterEstado, filterTipo, router]);

  const filteredPQRS = pqrs.filter(p => 
    p.titulo.toLowerCase().includes(search.toLowerCase()) ||
    p.numeroRadicado.toLowerCase().includes(search.toLowerCase()) ||
    p.solicitanteNombre.toLowerCase().includes(search.toLowerCase())
  );

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const getEstadoBadge = (estado: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'Pendiente': 'destructive',
      'En_Proceso': 'default',
      'Resuelto': 'secondary',
      'Cerrado': 'outline'
    };
    return <Badge variant={variants[estado] || 'default'}>{estado.replace('_', ' ')}</Badge>;
  };

  const getPrioridadColor = (prioridad: string) => {
    const colors: Record<string, string> = {
      'Alta': 'text-red-500 font-semibold',
      'Media': 'text-yellow-600',
      'Baja': 'text-green-500'
    };
    return colors[prioridad] || '';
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
        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al Dashboard
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle>Gestión de PQRS</CardTitle>
                <CardDescription>
                  Lista completa de Peticiones, Quejas, Reclamos y Sugerencias
                </CardDescription>
              </div>
              <Button asChild>
                <Link href="/pqrs/nuevo">
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo PQRS
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por título, radicado o solicitante..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterEstado} onValueChange={setFilterEstado}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Pendiente">Pendiente</SelectItem>
                  <SelectItem value="En_Proceso">En Proceso</SelectItem>
                  <SelectItem value="Resuelto">Resuelto</SelectItem>
                  <SelectItem value="Cerrado">Cerrado</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterTipo} onValueChange={setFilterTipo}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Peticion">Petición</SelectItem>
                  <SelectItem value="Queja">Queja</SelectItem>
                  <SelectItem value="Reclamo">Reclamo</SelectItem>
                  <SelectItem value="Sugerencia">Sugerencia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* List */}
            {filteredPQRS.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No se encontraron PQRS</p>
                <Button asChild className="mt-4">
                  <Link href="/pqrs/nuevo">Crear primer PQRS</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPQRS.map((item) => (
                  <Link
                    key={item.id}
                    href={`/pqrs/${item.id}`}
                    className="block p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm text-muted-foreground">
                            {item.numeroRadicado}
                          </span>
                          {getEstadoBadge(item.estado)}
                          <Badge variant="outline">{item.tipo}</Badge>
                        </div>
                        <h4 className="font-medium">{item.titulo}</h4>
                        <p className="text-sm text-muted-foreground">
                          {item.solicitanteNombre} • {new Date(item.createdAt).toLocaleDateString('es-CO')}
                          {item._count && item._count.respuestas > 0 && (
                            <span className="ml-2">• {item._count.respuestas} respuestas</span>
                          )}
                        </p>
                      </div>
                      <div className="text-sm">
                        <span className={getPrioridadColor(item.prioridad)}>
                          Prioridad: {item.prioridad}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
