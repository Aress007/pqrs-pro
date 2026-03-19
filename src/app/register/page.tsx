'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [empresa, setEmpresa] = useState({
    nombre: '',
    nit: '',
    email: '',
    telefono: '',
    direccion: ''
  });
  const [usuario, setUsuario] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleEmpresaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmpresa({ ...empresa, [e.target.name]: e.target.value });
  };

  const handleUsuarioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsuario({ ...usuario, [e.target.name]: e.target.value });
  };

  const handleNextStep = () => {
    setError('');
    if (!empresa.nombre || !empresa.nit || !empresa.email) {
      setError('Por favor completa los campos obligatorios de la empresa');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!usuario.nombre || !usuario.email || !usuario.password) {
      setError('Por favor completa todos los campos del usuario');
      return;
    }

    if (usuario.password !== usuario.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (usuario.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      await register({
        empresa,
        usuario: {
          nombre: usuario.nombre,
          email: usuario.email,
          password: usuario.password
        }
      });
    } catch (err: any) {
      setError(err.message || 'Error al registrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20 px-4 py-8">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <Link href="/" className="flex items-center justify-center gap-2 mb-4">
            <FileText className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">PQRS Pro</span>
          </Link>
          <CardTitle className="text-2xl">
            {step === 1 ? 'Datos de tu Empresa' : 'Crea tu Cuenta'}
          </CardTitle>
          <CardDescription>
            {step === 1 
              ? 'Comienza tu prueba gratis de 30 días' 
              : 'Datos del administrador de la cuenta'}
          </CardDescription>
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className={`h-2 w-12 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
            <div className={`h-2 w-12 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
          </div>
        </CardHeader>

        {step === 1 ? (
          <form onSubmit={(e) => { e.preventDefault(); handleNextStep(); }}>
            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre de la Empresa *</Label>
                <Input
                  id="nombre"
                  name="nombre"
                  placeholder="Mi Microempresa S.A.S."
                  value={empresa.nombre}
                  onChange={handleEmpresaChange}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nit">NIT *</Label>
                <Input
                  id="nit"
                  name="nit"
                  placeholder="900123456-7"
                  value={empresa.nit}
                  onChange={handleEmpresaChange}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email de la Empresa *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="contacto@miempresa.com"
                  value={empresa.email}
                  onChange={handleEmpresaChange}
                  required
                  disabled={loading}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telefono">Teléfono</Label>
                  <Input
                    id="telefono"
                    name="telefono"
                    placeholder="3181234567"
                    value={empresa.telefono}
                    onChange={handleEmpresaChange}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="direccion">Dirección</Label>
                  <Input
                    id="direccion"
                    name="direccion"
                    placeholder="Calle 10 # 5-23"
                    value={empresa.direccion}
                    onChange={handleEmpresaChange}
                    disabled={loading}
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full">
                Continuar
              </Button>
              <p className="text-sm text-muted-foreground text-center">
                ¿Ya tienes cuenta?{' '}
                <Link href="/login" className="text-primary hover:underline">
                  Inicia sesión
                </Link>
              </p>
            </CardFooter>
          </form>
        ) : (
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="usuarioNombre">Tu Nombre *</Label>
                <Input
                  id="usuarioNombre"
                  name="nombre"
                  placeholder="Juan Pérez"
                  value={usuario.nombre}
                  onChange={handleUsuarioChange}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="usuarioEmail">Tu Email *</Label>
                <Input
                  id="usuarioEmail"
                  name="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={usuario.email}
                  onChange={handleUsuarioChange}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña *</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={usuario.password}
                  onChange={handleUsuarioChange}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar Contraseña *</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={usuario.confirmPassword}
                  onChange={handleUsuarioChange}
                  required
                  disabled={loading}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Al registrarte, obtienes 30 días de prueba gratis sin compromiso.
              </p>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="button" variant="outline" className="w-full" onClick={() => setStep(1)}>
                Atrás
              </Button>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creando cuenta...
                  </>
                ) : (
                  'Crear Cuenta Gratis'
                )}
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
