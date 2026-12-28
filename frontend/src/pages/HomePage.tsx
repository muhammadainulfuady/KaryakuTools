import { useEffect } from 'react';
import { ToolCard } from '../components/tools/ToolCard';
import { TOOLS_CATALOG } from '../data/toolsCatalog';

export function HomePage() {
  useEffect(() => {
    document.title = 'KaryakuTools: 9 Alat Harian Gratis Tanpa Login';
  }, []);

  return (
    <div className="space-y-6">
      <section className="space-y-1.5 max-w-2xl">
        <h1>9 Alat Harian Gratis, Langsung Pakai</h1>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0">
          Pilih langsung alat yang Anda perlukan tanpa daftar akun. Foto, video lokal, QR Code, dan kata sandi diproses langsung di perangkat Anda.
        </p>
      </section>

      <section aria-label="Daftar 9 alat KaryakuTools">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOLS_CATALOG.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>
    </div>
  );
}
