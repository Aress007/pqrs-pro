import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/lib/auth-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PQRS Pro - Gestión Inteligente de PQRS para Microempresas",
  description: "Sistema SaaS para la gestión inteligente de Peticiones, Quejas, Reclamos y Sugerencias para microempresas en el área metropolitana de Cúcuta, Colombia.",
  keywords: ["PQRS", "gestión", "microempresas", "Cúcuta", "Colombia", "reclamos", "quejas", "sugerencias"],
  authors: [{ name: "PQRS Pro" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "PQRS Pro - Gestión Inteligente",
    description: "Sistema SaaS para gestión de PQRS con clasificación automática por IA",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
