// app/page.tsx — Landing page

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <h1 className="text-4xl font-semibold text-zinc-50 tracking-tight mb-3">
          {{PROJECT_NAME}}
        </h1>
        <p className="text-zinc-500 text-base mb-8">
          Generado con <span className="text-zinc-400">create-mystack</span>
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/login"
            className="bg-zinc-50 text-zinc-900 font-medium px-5 py-2.5 rounded-lg hover:bg-white transition-colors text-sm"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="border border-zinc-700 text-zinc-300 font-medium px-5 py-2.5 rounded-lg hover:bg-zinc-800 hover:border-zinc-600 transition-colors text-sm"
          >
            Crear cuenta
          </Link>
        </div>
      </div>
    </div>
  );
}
