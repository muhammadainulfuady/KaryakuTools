import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ToolHeader } from '../components/layout';
import { Button, Card } from '../components/ui';
import { BROWSER_TOOLS, SERVER_TOOLS } from '../data/toolsCatalog';

export function PrivacyPage() {
  useEffect(() => {
    document.title = 'Privasi & Keamanan | KaryakuTools';
  }, []);

  return (
    <div className="space-y-6">
      <ToolHeader
        title="Privasi & Cara Kerja"
        description="Penjelasan sederhana tentang bagaimana file dan tautan Anda dijaga saat menggunakan KaryakuTools."
        privacyMode="browser"
      />

      <Card variant="sage" className="space-y-4">
        <h2 className="m-0">5 Alat yang Diproses Langsung di Perangkat Anda</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0">
          Foto, video, teks QR, dan kata sandi Anda diproses langsung di perangkat Anda sendiri. File pribadi tidak pernah dikirim atau disimpan di mana pun:
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 list-none p-0 m-0">
          {BROWSER_TOOLS.map((tool) => (
            <li
              key={tool.id}
              className="flex items-start gap-2.5 p-3 rounded-[14px] bg-[var(--bg-surface)]/80 border border-[var(--clay-border-light)]"
            >
              <i
                className={`bx ${tool.icon} text-[1.2rem] text-[var(--status-success)] mt-0.5 shrink-0`}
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
      </Card>

      <Card variant="apricot" className="space-y-4">
        <h2 className="m-0">4 Alat Utilitas Tautan & Video</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0">
          Saat mengunduh video, file diteruskan langsung ke perangkat Anda tanpa disimpan sebagai arsip. Untuk tautan pendek, kami hanya menyimpan alamat tujuan dan nama pendeknya tanpa mencatat identitas atau jumlah klik pengunjung.
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 list-none p-0 m-0">
          {SERVER_TOOLS.map((tool) => (
            <li
              key={tool.id}
              className="flex items-start gap-2.5 p-3 rounded-[14px] bg-[var(--bg-surface)]/80 border border-[var(--clay-border-light)]"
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
      </Card>

      <div>
        <Link to="/" className="no-underline">
          <Button variant="secondary" leftIcon="bx-arrow-back">
            Kembali ke UI Kit
          </Button>
        </Link>
      </div>
    </div>
  );
}
