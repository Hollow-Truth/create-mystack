// app/layout.tsx — Layout raíz de la aplicación

import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: '{{PROJECT_NAME}}',
  description: 'Generado con create-mystack',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <Navbar />
        <main style={{ padding: '1.5rem' }}>{children}</main>
      </body>
    </html>
  );
}
