import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ToolHeader } from '../components/layout';
import { Button, Card, ToolBrandIcon } from '../components/ui';
import { BROWSER_TOOLS, SERVER_TOOLS } from '../data/toolsCatalog';

export function PrivacyPage() {
  useEffect(() => {
    document.title = 'Privasi & Keamanan | KaryakuTools';
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ToolHeader
        title="Privasi & Cara Kerja"
        description="Penjelasan sederhana tentang bagaimana file dan tautan Anda dijaga saat menggunakan KaryakuTools."
        privacyMode="browser"
      />

      <Card variant="mint" className="space-y-4">
        <h2 className="m-0">5 Alat yang Diproses Langsung di Perangkat Anda</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0">
          Foto, video, teks QR, dan kata sandi Anda diproses langsung di perangkat Anda sendiri. File pribadi tidak pernah dikirim atau disimpan di mana pun:
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0 m-0">
          {BROWSER_TOOLS.map((tool) => (
            <li
              key={tool.id}
              className="flex items-start gap-3 p-3.5 rounded-[12px] bg-[var(--bg-surface)] border-2 border-[var(--ink-border)]"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: tool.theme.iconBg }}
                className="inline-flex items-center justify-center w-9 h-9 rounded-[9px] border border-[var(--ink-border)] text-[#ffffff] shrink-0"
              >
                <ToolBrandIcon toolId={tool.id} className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[0.9375rem] font-bold text-[var(--text-primary)] m-0">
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

      <Card variant="sky" className="space-y-4">
        <h2 className="m-0">4 Alat Utilitas Tautan & Video</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0">
          Saat mengunduh video, file diteruskan langsung ke perangkat Anda tanpa disimpan sebagai arsip. Untuk tautan pendek, kami hanya menyimpan alamat tujuan dan nama pendeknya tanpa mencatat identitas atau jumlah klik pengunjung.
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0 m-0">
          {SERVER_TOOLS.map((tool) => (
            <li
              key={tool.id}
              className="flex items-start gap-3 p-3.5 rounded-[12px] bg-[var(--bg-surface)] border-2 border-[var(--ink-border)]"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: tool.theme.iconBg }}
                className="inline-flex items-center justify-center w-9 h-9 rounded-[9px] border border-[var(--ink-border)] text-[#ffffff] shrink-0"
              >
                <ToolBrandIcon toolId={tool.id} className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[0.9375rem] font-bold text-[var(--text-primary)] m-0">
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
            Kembali ke Beranda
          </Button>
        </Link>
      </div>
    </div>
  );
}
