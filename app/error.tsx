'use client';

// Route-level error boundary (Phase 1, TECH). Without it, a runtime error in a
// page shows the default unstyled Next.js error screen in English.
import Link from 'next/link';
import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-[#111113] text-[#F1E8DB] px-4 pt-32 pb-16">
      <div className="max-w-xl text-center">
        <h1 className="text-3xl sm:text-4xl font-black text-[#FFFFFF] uppercase tracking-tight mb-4">
          Algo ha salido mal
        </h1>
        <p className="text-[#F1E8DB]/80 font-medium mb-8">
          Se ha producido un error al cargar esta página. Inténtalo de nuevo o vuelve al inicio.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-3 rounded-full bg-[#CA1421] text-[#FFFFFF] font-black text-xs uppercase tracking-widest hover:bg-[#FFC400] hover:text-[#111113] transition-colors"
          >
            Reintentar
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-full bg-white/10 text-[#FFFFFF] font-black text-xs uppercase tracking-widest hover:bg-white/20 transition-colors"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
