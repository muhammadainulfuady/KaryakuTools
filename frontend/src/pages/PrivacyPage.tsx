import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ToolHeader } from '../components/layout';
import { Button } from '../components/ui';
import { BROWSER_TOOLS, SERVER_TOOLS } from '../data/toolsCatalog';

export function PrivacyPage() {
  useEffect(() => {
    document.title = 'Kebijakan Privasi | KaryakuTools';
  }, []);

  return (
    <div className="space-y-6">
      <ToolHeader
        title="Privasi & Cara Kerja"
        description="Penjelasan transparan mengenai alat mana yang berjalan 100% di browser Anda dan mana yang memerlukan koneksi server."
        privacyMode="browser"
      />

      <section className="p-5 sm:p-6 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-4">
        <h2>5 Alat yang Berjalan 100% di Browser (Zero Upload)</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0">
          Foto, video, teks QR, dan password Anda diproses langsung di memori perangkat menggunakan WebAssembly, Canvas, dan Web Crypto API. Tidak ada endpoint backend yang menerima atau mencatat data dari lima alat berikut:
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 list-none p-0 m-0">
          {BROWSER_TOOLS.map((tool) => (
            <li
              key={tool.id}
              className="flex items-start gap-2.5 p-3 rounded-[var(--radius-md)] bg-[var(--bg-subtle)]"
            >
              <i
                className={`bx ${tool.icon} text-[1.2rem] text-[var(--accent-primary)] mt-0.5 shrink-0`}
                aria-hidden="true"
              />
              <div>
                <p className="text-[0.9375rem] font-semibold text-[var(--text-primary)] m-0">
                  {tool.name}
                </p>
                <p className="text-[0.8125rem] text-[var(--text-secondary)] m-0">
                  {tool.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="p-5 sm:p-6 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-4">
        <h2>4 Alat yang Memerlukan Server</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0">
          Alat downloader mengalirkan media secara stream-through tanpa menyimpan file permanen di disk server. Short URL hanya menyimpan tautan asli dan kode pendek di database, serta melakukan redirect HTTP 302 tanpa mencatat IP atau statistik klik pengunjung.
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 list-none p-0 m-0">
          {SERVER_TOOLS.map((tool) => (
            <li
              key={tool.id}
              className="flex items-start gap-2.5 p-3 rounded-[var(--radius-md)] bg-[var(--bg-subtle)]"
            >
              <i
                className={`bx ${tool.icon} text-[1.2rem] text-[var(--signal-amber)] mt-0.5 shrink-0`}
                aria-hidden="true"
              />
              <div>
                <p className="text-[0.9375rem] font-semibold text-[var(--text-primary)] m-0">
                  {tool.name}
                </p>
                <p className="text-[0.8125rem] text-[var(--text-secondary)] m-0">
                  {tool.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div>
        <Link to="/" className="no-underline">
          <Button variant="secondary" leftIcon="bx-arrow-back">
            Kembali ke Katalog Komponen
          </Button>
        </Link>
      </div>
    </div>
  );
}
