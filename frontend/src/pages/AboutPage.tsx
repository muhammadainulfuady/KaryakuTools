import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card } from '../components/ui';

export function AboutPage() {
  useEffect(() => {
    document.title = 'Tentang KaryakuTools';
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="space-y-2.5">
        <h1>Tentang KaryakuTools</h1>
        <p className="text-[1rem] text-[var(--text-secondary)] m-0">
          Satu tempat bersih untuk 9 alat harian penting tanpa biaya berlangganan, tanpa login, dan tanpa iklan yang mengganggu.
        </p>
      </header>

      <Card variant="sky" className="space-y-3">
        <h2 className="m-0">Masalah yang Ingin Diselesaikan</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0 leading-relaxed">
          Banyak layanan gratis di internet membatasi jumlah tautan pendek custom, memaksa pengguna membuat akun, atau menaruh tombol unduh palsu di sela iklan. Di sisi lain, mengunggah foto KTP, pas foto, atau video pribadi ke situs asing membawa risiko kebocoran privasi.
        </p>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0 leading-relaxed">
          KaryakuTools dibuat untuk menjawab kebutuhan tersebut: 5 alat pengolahan media (Hapus Background, Video ke MP3, Perbesar Gambar, QR Code, dan Kata Sandi) berjalan langsung di perangkat Anda sendiri, sedangkan alat tautan pendek dan pengunduh video bekerja langsung tanpa menyimpan file pribadi Anda.
        </p>
      </Card>

      <Card variant="mint" className="space-y-3">
        <h2 className="m-0">Prinsip Utama</h2>
        <ul className="space-y-2 pl-5 m-0 text-[0.9375rem] text-[var(--text-secondary)]">
          <li>
            <strong className="text-[var(--text-primary)]">Gratis dan langsung pakai:</strong>{' '}
            seluruh 9 alat dapat dibuka tanpa registrasi atau batasan akun.
          </li>
          <li>
            <strong className="text-[var(--text-primary)]">Privasi sejak awal:</strong>{' '}
            foto, video lokal, teks QR, dan kata sandi tidak pernah dikirim keluar dari perangkat Anda.
          </li>
          <li>
            <strong className="text-[var(--text-primary)]">Terbuka untuk umum:</strong>{' '}
            kode sumber KaryakuTools terbuka sehingga siapa pun bisa memeriksa cara kerjanya.
          </li>
        </ul>
      </Card>

      <Card variant="butter" className="space-y-4">
        <h2 className="m-0">Tentang Pembuat</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0 leading-relaxed">
          KaryakuTools dikembangkan oleh{' '}
          <strong className="text-[var(--text-primary)]">Muhammad Ainul Fuady</strong>{' '}
          sebagai proyek utilitas web open-source untuk membantu pelajar, kreator, dan pengguna sehari-hari menyelesaikan tugas digital dengan lebih cepat dan aman.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="https://github.com/muhammadainulfuady/KaryakuTools"
            target="_blank"
            rel="noreferrer"
            className="no-underline"
          >
            <Button variant="primary" size="sm" leftIcon="bxl-github">
              Lihat Repositori GitHub
            </Button>
          </a>
          <Link to="/privacy" className="no-underline">
            <Button variant="outline" size="sm" leftIcon="bx-shield-quarter">
              Baca Kebijakan Privasi
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
