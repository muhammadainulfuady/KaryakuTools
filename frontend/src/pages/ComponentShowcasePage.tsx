import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PrivacyBadge, ThemeToggle } from '../components/layout';
import {
  Alert,
  Badge,
  BeforeAfterSlider,
  Button,
  Card,
  CopyButton,
  Disclosure,
  EmptyState,
  FileDropzone,
  InfoTooltip,
  Input,
  ProgressBar,
  Select,
  Skeleton,
  Slider,
  Switch,
  Textarea,
} from '../components/ui';
import { cn } from '../utils/cn';

type DesignSectionId = 'all' | 'card' | 'button' | 'form' | 'media';

interface DesignRouteItem {
  id: DesignSectionId;
  to: string;
  label: string;
  icon: string;
}

const DESIGN_ROUTES: readonly DesignRouteItem[] = [
  { id: 'all', to: '/design-system', label: 'Semua', icon: 'bx-grid-alt' },
  { id: 'card', to: '/design-system/card', label: 'Card', icon: 'bx-card' },
  { id: 'button', to: '/design-system/button', label: 'Button', icon: 'bx-pointer' },
  { id: 'form', to: '/design-system/form', label: 'Form & Select', icon: 'bx-slider-alt' },
  { id: 'media', to: '/design-system/media', label: 'Status & Media', icon: 'bx-image' },
];

const BITRATE_OPTIONS = [
  { value: '128', label: '128 kbps (Ukuran hemat)' },
  { value: '192', label: '192 kbps (Seimbang)' },
  { value: '320', label: '320 kbps (Suara paling jernih)' },
];

const SAMPLE_BEFORE_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">' +
      '<rect width="800" height="500" fill="#e2eeff"/>' +
      '<rect x="90" y="70" width="620" height="360" rx="22" fill="#94b0d8" opacity="0.45"/>' +
      '<circle cx="290" cy="250" r="105" fill="#64748b" opacity="0.55"/>' +
      '<rect x="430" y="165" width="210" height="170" rx="16" fill="#7c93b5" opacity="0.6"/>' +
      '<text x="400" y="468" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#334155">Sampel Awal (Sebelum)</text>' +
      '</svg>',
  );

const SAMPLE_AFTER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">' +
      '<circle cx="290" cy="250" r="105" fill="#2563eb"/>' +
      '<rect x="430" y="165" width="210" height="170" rx="16" fill="#15803d"/>' +
      '<circle cx="290" cy="250" r="46" fill="#ffffff"/>' +
      '<rect x="475" y="210" width="120" height="80" rx="10" fill="#ffffff"/>' +
      '<text x="400" y="468" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="600" fill="#15803d">Sampel Bersih (Sesudah)</text>' +
      '</svg>',
  );

function resolveSection(raw: string | undefined): DesignSectionId {
  if (raw === 'card' || raw === 'button' || raw === 'form' || raw === 'media') {
    return raw;
  }
  return 'all';
}

export function ComponentShowcasePage() {
  const { section } = useParams<{ section?: string }>();
  const activeSection = resolveSection(section);
  const currentRouteIndex = DESIGN_ROUTES.findIndex((r) => r.id === activeSection);
  const prevRoute = currentRouteIndex > 0 ? DESIGN_ROUTES[currentRouteIndex - 1] : null;
  const nextRoute =
    currentRouteIndex >= 0 && currentRouteIndex < DESIGN_ROUTES.length - 1
      ? DESIGN_ROUTES[currentRouteIndex + 1]
      : null;

  const [clickCount, setClickCount] = useState(0);
  const [demoLoading, setDemoLoading] = useState(false);
  const [aliasValue, setAliasValue] = useState('soal_praktikum');
  const [simulateError, setSimulateError] = useState(false);
  const [qrText, setQrText] = useState('https://krt.id/soal_praktikum');
  const [bitrate, setBitrate] = useState('192');
  const [useUppercase, setUseUppercase] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [passwordLength, setPasswordLength] = useState(20);
  const [progress, setProgress] = useState(55);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isWaitingMode, setIsWaitingMode] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; sizeKb: number } | null>(
    null,
  );
  const [showCheckerboard, setShowCheckerboard] = useState(true);

  const progressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const activeItem = DESIGN_ROUTES.find((r) => r.id === activeSection);
    document.title = activeItem && activeItem.id !== 'all'
      ? `${activeItem.label} | Design System KaryakuTools`
      : 'Design System | KaryakuTools';

    return () => {
      if (progressTimerRef.current !== null) {
        window.clearInterval(progressTimerRef.current);
      }
    };
  }, [activeSection]);

  const aliasError = useMemo(() => {
    if (simulateError) {
      return 'Nama tautan "soal_praktikum" sudah dipakai. Coba nama lain.';
    }
    if (aliasValue.length > 0 && !/^[a-zA-Z0-9_-]{3,64}$/.test(aliasValue)) {
      return 'Gunakan 3 sampai 64 karakter: huruf, angka, garis bawah (_), atau tanda hubung (-).';
    }
    return undefined;
  }, [aliasValue, simulateError]);

  function startSimulation() {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
    }
    setIsWaitingMode(false);
    setProgress(0);
    setIsSimulating(true);

    progressTimerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (progressTimerRef.current !== null) {
            window.clearInterval(progressTimerRef.current);
            progressTimerRef.current = null;
          }
          setIsSimulating(false);
          return 100;
        }
        return Math.min(100, prev + 10);
      });
    }, 300);
  }

  function cancelSimulation() {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    setIsSimulating(false);
    setIsWaitingMode(false);
    setProgress(0);
  }

  const showCards = activeSection === 'all' || activeSection === 'card';
  const showButtons = activeSection === 'all' || activeSection === 'button';
  const showForms = activeSection === 'all' || activeSection === 'form';
  const showMedia = activeSection === 'all' || activeSection === 'media';

  return (
    <div className="min-h-dvh">
      <a href="#ui-kit-main" className="skip-link">
        Langsung ke katalog komponen
      </a>

      <main
        id="ui-kit-main"
        tabIndex={-1}
        className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 focus:outline-none"
      >
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1.5">
            <h1>Design System KaryakuTools</h1>
            <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0 max-w-xl">
              Pratinjau komponen dasar secara terpisah per rute agar mudah diperiksa satu per satu.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link to="/" className="no-underline">
              <Button variant="outline" size="sm" leftIcon="bx-home-alt">
                Beranda
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* Navigasi sub-rute /design-system/* */}
        <nav
          aria-label="Navigasi komponen Design System"
          className="clay-recessed inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-[var(--radius-control)] max-w-full"
        >
          {DESIGN_ROUTES.map((item) => {
            const isActive = item.id === activeSection;
            return (
              <Link
                key={item.id}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'clay-btn inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-[12px] text-[0.875rem] font-semibold no-underline',
                  isActive
                    ? 'clay-btn-primary'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]/75 border border-transparent',
                )}
              >
                <i className={cn('bx text-[1.1rem]', item.icon)} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* 1. CARDS */}
        {showCards && (
          <section aria-labelledby="sec-cards" className="space-y-4">
            <h2 id="sec-cards">Card & Info Tooltip</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <Card variant="sky" interactive className="flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      style={{
                        background: 'var(--clay-btn-primary)',
                        boxShadow: 'var(--shadow-clay-btn-primary)',
                      }}
                      className="inline-flex items-center justify-center w-11 h-11 rounded-[14px] text-[#ffffff] shrink-0"
                    >
                      <i className="bx bx-link text-[1.35rem]" />
                    </span>
                    <h3 className="m-0">Short URL</h3>
                  </div>
                  <InfoTooltip
                    label="Info Short URL"
                    content="Buat tautan pendek dengan nama pilihan sendiri, gratis tanpa daftar akun dan tanpa pelacakan."
                  />
                </div>

                <p className="font-mono-data text-[1.0625rem] font-semibold text-[var(--text-primary)] m-0">
                  krt.id/soal_uas
                </p>

                <Button variant="primary" size="sm" leftIcon="bx-link" fullWidth>
                  Perpendek Tautan
                </Button>
              </Card>

              <Card variant="mint" interactive className="flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      style={{
                        background: 'var(--clay-btn-success)',
                        boxShadow: 'var(--shadow-clay-btn-success)',
                      }}
                      className="inline-flex items-center justify-center w-11 h-11 rounded-[14px] text-[#ffffff] shrink-0"
                    >
                      <i className="bx bx-cut text-[1.35rem]" />
                    </span>
                    <h3 className="m-0">Hapus Latar Foto</h3>
                  </div>
                  <InfoTooltip
                    label="Info Hapus Latar Foto"
                    content="Latar belakang foto dihapus langsung di perangkat Anda. Foto pribadi tidak dikirim ke mana pun."
                  />
                </div>

                <div className="flex items-center">
                  <PrivacyBadge mode="browser" />
                </div>

                <Button variant="success" size="sm" leftIcon="bx-image" fullWidth>
                  Hapus Background
                </Button>
              </Card>

              <Card variant="ceramic" interactive className="flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      style={{
                        background: 'var(--clay-btn-secondary)',
                        boxShadow: 'var(--shadow-clay-btn-secondary)',
                      }}
                      className="inline-flex items-center justify-center w-11 h-11 rounded-[14px] border border-[var(--clay-border-light)] text-[var(--accent-primary)] shrink-0"
                    >
                      <i className="bx bxl-youtube text-[1.4rem]" />
                    </span>
                    <h3 className="m-0">Unduh YouTube</h3>
                  </div>
                  <InfoTooltip
                    label="Info Unduh YouTube"
                    content="Simpan video MP4 dari kualitas hemat hingga 4K atau ambil suaranya saja dalam format MP3."
                  />
                </div>

                <div className="flex items-center">
                  <PrivacyBadge mode="server" />
                </div>

                <Button variant="secondary" size="sm" leftIcon="bx-download" fullWidth>
                  Ambil Video
                </Button>
              </Card>
            </div>
          </section>
        )}

        {/* 2. BUTTONS */}
        {showButtons && (
          <section aria-labelledby="sec-buttons" className="space-y-4">
            <h2 id="sec-buttons">Button & Tombol Salin</h2>

            <Card variant="ceramic" className="space-y-6">
              <div className="space-y-2.5">
                <p className="text-[0.8125rem] font-semibold text-[var(--text-muted)] m-0">
                  Varian Tombol
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    leftIcon="bx-link"
                    loading={demoLoading}
                    loadingText="Memproses..."
                    onClick={() => setClickCount((c) => c + 1)}
                  >
                    Utama ({clickCount})
                  </Button>
                  <Button variant="success" leftIcon="bx-check">
                    Sukses
                  </Button>
                  <Button
                    variant="secondary"
                    leftIcon="bx-refresh"
                    onClick={() => setDemoLoading((prev) => !prev)}
                  >
                    {demoLoading ? 'Matikan Loading' : 'Sekunder'}
                  </Button>
                  <Button variant="outline" leftIcon="bx-sliders">
                    Garis Tepi
                  </Button>
                  <Button
                    variant="ghost"
                    leftIcon="bx-reset"
                    onClick={() => setClickCount(0)}
                  >
                    Halus
                  </Button>
                  <Button variant="danger" leftIcon="bx-trash" onClick={cancelSimulation}>
                    Hapus
                  </Button>
                  <Button variant="outline" disabled>
                    Nonaktif
                  </Button>
                </div>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-[var(--border-default)]">
                <p className="text-[0.8125rem] font-semibold text-[var(--text-muted)] m-0">
                  Ukuran & Salin Tautan
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" size="sm">
                    Kecil
                  </Button>
                  <Button variant="primary" size="md">
                    Sedang
                  </Button>
                  <Button variant="primary" size="lg">
                    Besar
                  </Button>
                  <CopyButton text={`https://krt.id/${aliasValue || 'contoh7'}`} />
                </div>
              </div>
            </Card>
          </section>
        )}

        {/* 3. FORM & SELECT 3D */}
        {showForms && (
          <section aria-labelledby="sec-forms" className="space-y-4">
            <h2 id="sec-forms">Input, Dropdown Select 3D, Sakelar & Slider</h2>

            <Card variant="ceramic" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4 min-w-0">
                  <Input
                    label="Nama Tautan Pendek"
                    prefix="krt.id/"
                    value={aliasValue}
                    onChange={(e) => setAliasValue(e.target.value)}
                    placeholder="nama_tautan"
                    mono
                    error={aliasError}
                    hint="Boleh memakai huruf, angka, garis bawah, atau tanda hubung."
                  />

                  <Switch
                    label="Lihat contoh pesan kesalahan"
                    checked={simulateError}
                    onChange={setSimulateError}
                  />

                  <Select
                    label="Kualitas Suara MP3"
                    options={BITRATE_OPTIONS}
                    value={bitrate}
                    onChange={setBitrate}
                    hint={`Dipilih saat ini: ${bitrate} kbps`}
                  />
                </div>

                <div className="space-y-4 min-w-0">
                  <Textarea
                    label="Teks atau Tautan untuk QR Code"
                    value={qrText}
                    onChange={(e) => setQrText(e.target.value)}
                    maxLength={240}
                    showCount
                    rows={3}
                  />

                  <Slider
                    label="Panjang Kata Sandi"
                    min={8}
                    max={128}
                    value={passwordLength}
                    onChange={setPasswordLength}
                    valueDisplay={`${passwordLength} karakter`}
                  />
                </div>
              </div>

              <Disclosure
                title="Pengaturan Lanjutan"
                subtitle="Klik untuk membuka pilihan tambahan"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Switch
                    label="Huruf besar (A-Z)"
                    checked={useUppercase}
                    onChange={setUseUppercase}
                  />
                  <Switch
                    label="Simbol (!@#$)"
                    checked={useSymbols}
                    onChange={setUseSymbols}
                  />
                </div>
              </Disclosure>
            </Card>
          </section>
        )}

        {/* 4. STATUS, PROGRESS & MEDIA */}
        {showMedia && (
          <section aria-labelledby="sec-media" className="space-y-5">
            <h2 id="sec-media">Label Status, Peringatan, Progres & Media</h2>

            <Card variant="ceramic" padding="sm" className="flex flex-wrap items-center gap-2.5">
              <PrivacyBadge mode="browser" />
              <PrivacyBadge mode="server" />
              <PrivacyBadge mode="public" />
              <Badge variant="success" icon="bx-check">
                Tersedia
              </Badge>
              <Badge variant="warning" icon="bx-error">
                Warna Kurang Jelas
              </Badge>
              <Badge variant="neutral" icon="bx-video">
                1080p HD
              </Badge>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <Alert variant="info" title="Info">
                Pemakaian berikutnya akan lebih cepat karena file pendukung sudah tersimpan di perangkat Anda.
              </Alert>
              <Alert variant="success" title="Berhasil">
                Tautan pendek Anda sudah dibuat dan langsung siap dibagikan.
              </Alert>
              <Alert variant="warning" title="Perhatian">
                Warna QR terlalu tipis untuk dipindai kamera. Pilih warna yang lebih gelap.
              </Alert>
              <Alert variant="error" title="Tautan tidak sesuai">
                Pastikan tautan berasal dari TikTok, YouTube, atau CapCut yang valid.
              </Alert>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon="bx-play"
                  disabled={isSimulating}
                  onClick={startSimulation}
                >
                  Coba Simulasi Progres
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    cancelSimulation();
                    setIsWaitingMode((prev) => !prev);
                  }}
                >
                  {isWaitingMode ? 'Tampilkan Persen' : 'Mode Menunggu'}
                </Button>
              </div>

              <ProgressBar
                value={isWaitingMode ? 'indeterminate' : progress}
                stageLabel={
                  isWaitingMode
                    ? 'Menyiapkan alat di perangkat Anda...'
                    : progress === 100
                      ? 'Selesai diproses'
                      : 'Sedang memproses file Anda...'
                }
                onCancel={cancelSimulation}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
              <Card variant="ceramic" className="space-y-3">
                <h3 className="m-0">Area Pilih File</h3>
                <FileDropzone
                  accept="image/png,image/jpeg,image/webp"
                  maxSizeBytes={5 * 1024 * 1024}
                  title="Tarik gambar JPG, PNG, atau WebP ke sini"
                  subtitle="Maksimal 5 MB. Diproses langsung di perangkat Anda."
                  buttonLabel="Pilih Gambar"
                  onFileSelect={(file) =>
                    setSelectedFile({
                      name: file.name,
                      sizeKb: Math.max(1, Math.round(file.size / 1024)),
                    })
                  }
                />
                {selectedFile && (
                  <Alert
                    variant="success"
                    title="File siap diproses"
                    action={
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedFile(null)}
                      >
                        Hapus
                      </Button>
                    }
                  >
                    <span className="font-mono-data">{selectedFile.name}</span> (
                    {selectedFile.sizeKb} KB)
                  </Alert>
                )}
              </Card>

              <Card variant="ceramic" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0">Perbandingan Sebelum & Sesudah</h3>
                  <Switch
                    label="Latar transparan"
                    checked={showCheckerboard}
                    onChange={setShowCheckerboard}
                  />
                </div>
                <BeforeAfterSlider
                  beforeSrc={SAMPLE_BEFORE_SVG}
                  afterSrc={SAMPLE_AFTER_SVG}
                  checkerboard={showCheckerboard}
                />
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <EmptyState
                icon="bx-link-alt"
                title="Belum ada hasil"
                description="Masukkan tautan atau pilih file terlebih dahulu untuk mulai memproses."
                action={
                  <Link to="/design-system/card" className="no-underline">
                    <Button variant="secondary" size="sm">
                      Lihat Card
                    </Button>
                  </Link>
                }
              />

              <Card variant="ceramic" className="space-y-3">
                <h3 className="m-0">Tampilan Memuat</h3>
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <div className="flex gap-2.5 pt-1">
                  <Skeleton className="h-11 w-28" />
                  <Skeleton className="h-11 w-24" />
                </div>
              </Card>
            </div>
          </section>
        )}

        {/* Navigasi berurutan antar sub-halaman Design System */}
        <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-default)]">
          <div>
            {prevRoute && (
              <Link to={prevRoute.to} className="no-underline">
                <Button variant="outline" size="sm" leftIcon="bx-left-arrow-alt">
                  Sebelumnya: {prevRoute.label}
                </Button>
              </Link>
            )}
          </div>
          <div>
            {nextRoute && (
              <Link to={nextRoute.to} className="no-underline">
                <Button variant="primary" size="sm" rightIcon="bx-right-arrow-alt">
                  Lanjut: {nextRoute.label}
                </Button>
              </Link>
            )}
          </div>
        </footer>
      </main>
    </div>
  );
}
