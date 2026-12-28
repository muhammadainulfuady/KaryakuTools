import { useEffect, useMemo, useRef, useState } from 'react';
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
  Tabs,
  Textarea,
  type TabItem,
} from '../components/ui';

const GALLERY_TABS: readonly TabItem[] = [
  { id: 'all', label: 'Semua', icon: 'bx-grid-alt' },
  { id: 'cards', label: 'Card', icon: 'bx-card' },
  { id: 'buttons', label: 'Button', icon: 'bx-pointer' },
  { id: 'forms', label: 'Form & Input', icon: 'bx-slider-alt' },
  { id: 'media', label: 'Status & Media', icon: 'bx-image' },
];

const BITRATE_OPTIONS = [
  { value: '128', label: '128 kbps (Ukuran hemat)' },
  { value: '192', label: '192 kbps (Seimbang)' },
  { value: '320', label: '320 kbps (Kualitas tertinggi)' },
];

const SAMPLE_BEFORE_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">' +
      '<rect width="800" height="500" fill="#d9eef7"/>' +
      '<rect x="90" y="70" width="620" height="360" rx="22" fill="#8cb3c7" opacity="0.45"/>' +
      '<circle cx="290" cy="250" r="105" fill="#4f7489" opacity="0.55"/>' +
      '<rect x="430" y="165" width="210" height="170" rx="16" fill="#678ca0" opacity="0.6"/>' +
      '<text x="400" y="468" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#1e4e68">Sampel Awal (Sebelum)</text>' +
      '</svg>',
  );

const SAMPLE_AFTER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">' +
      '<circle cx="290" cy="250" r="105" fill="#0e7490"/>' +
      '<rect x="430" y="165" width="210" height="170" rx="16" fill="#047857"/>' +
      '<circle cx="290" cy="250" r="46" fill="#ffffff"/>' +
      '<rect x="475" y="210" width="120" height="80" rx="10" fill="#ffffff"/>' +
      '<text x="400" y="468" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="600" fill="#047857">Sampel Bersih (Sesudah)</text>' +
      '</svg>',
  );

export function ComponentShowcasePage() {
  const [activeTab, setActiveTab] = useState('all');

  // Interactive demo states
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
  const [isIndeterminate, setIsIndeterminate] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; sizeKb: number } | null>(
    null,
  );
  const [showCheckerboard, setShowCheckerboard] = useState(true);

  const progressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.title = 'KaryakuTools UI Kit';
    return () => {
      if (progressTimerRef.current !== null) {
        window.clearInterval(progressTimerRef.current);
      }
    };
  }, []);

  const aliasError = useMemo(() => {
    if (simulateError) {
      return 'Alias "soal_praktikum" sudah digunakan. Coba variasi lain.';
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
    setIsIndeterminate(false);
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
    setIsIndeterminate(false);
    setProgress(0);
  }

  const showCards = activeTab === 'all' || activeTab === 'cards';
  const showButtons = activeTab === 'all' || activeTab === 'buttons';
  const showForms = activeTab === 'all' || activeTab === 'forms';
  const showMedia = activeTab === 'all' || activeTab === 'media';

  return (
    <div className="min-h-dvh">
      <a href="#ui-kit-main" className="skip-link">
        Langsung ke katalog komponen
      </a>

      <main
        id="ui-kit-main"
        tabIndex={-1}
        className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10 focus:outline-none"
      >
        {/* Header ringkas UI Kit (bukan web app penuh) */}
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1.5">
            <h1>KaryakuTools UI Kit</h1>
            <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0 max-w-xl">
              Pratinjau komponen Claymorphism 3D (Card, Button, Form, Badge, Tooltip, Progress, Dropzone, dan Slider) untuk diperiksa sebelum menyusun halaman aplikasi.
            </p>
          </div>
          <div className="shrink-0">
            <ThemeToggle />
          </div>
        </header>

        {/* Filter jenis komponen */}
        <div>
          <Tabs
            items={GALLERY_TABS}
            activeId={activeTab}
            onChange={setActiveTab}
            ariaLabel="Filter jenis komponen UI"
          />
        </div>

        {/* ============================================================
            1. CARDS (Ceramic, Ocean, Mint + InfoTooltip Minimalis)
            ============================================================ */}
        {showCards && (
          <section aria-labelledby="sec-cards" className="space-y-4">
            <h2 id="sec-cards">1. Card (Claymorphism 3D + InfoTooltip)</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Ocean Card */}
              <Card variant="ocean" interactive className="flex flex-col justify-between gap-5">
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
                    content="Perpendek tautan dengan custom alias tanpa batas dan tanpa login. Redirect memakai HTTP 302 tanpa pelacakan."
                  />
                </div>

                <p className="font-mono-data text-[1.0625rem] font-semibold text-[var(--text-primary)] m-0">
                  krt.id/soal_uas
                </p>

                <Button variant="primary" size="sm" leftIcon="bx-link" fullWidth>
                  Perpendek URL
                </Button>
              </Card>

              {/* Mint Card */}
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
                    <h3 className="m-0">Remove BG</h3>
                  </div>
                  <InfoTooltip
                    label="Info Remove BG"
                    content="Hapus latar belakang foto 100% di browser menggunakan ONNX Web. Foto tidak pernah diunggah ke server."
                  />
                </div>

                <div className="flex items-center">
                  <PrivacyBadge mode="browser" />
                </div>

                <Button variant="success" size="sm" leftIcon="bx-image" fullWidth>
                  Hapus Background
                </Button>
              </Card>

              {/* Ceramic Card */}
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
                    <h3 className="m-0">YouTube</h3>
                  </div>
                  <InfoTooltip
                    label="Info Downloader YouTube"
                    content="Unduh video MP4 dari 144p hingga 4K serta audio MP3 secara stream-through tanpa menyimpan file di server."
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

        {/* ============================================================
            2. BUTTONS (6 Clay Variants + Sizes + CopyButton)
            ============================================================ */}
        {showButtons && (
          <section aria-labelledby="sec-buttons" className="space-y-4">
            <h2 id="sec-buttons">2. Button & CopyButton (Soft 3D Jelly / Clay)</h2>

            <Card variant="ceramic" className="space-y-6">
              <div className="space-y-2.5">
                <p className="text-[0.8125rem] font-semibold text-[var(--text-muted)] m-0">
                  Varian Utama
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    leftIcon="bx-link"
                    loading={demoLoading}
                    loadingText="Memproses..."
                    onClick={() => setClickCount((c) => c + 1)}
                  >
                    Primary ({clickCount})
                  </Button>
                  <Button variant="success" leftIcon="bx-check">
                    Success 3D
                  </Button>
                  <Button
                    variant="secondary"
                    leftIcon="bx-refresh"
                    onClick={() => setDemoLoading((prev) => !prev)}
                  >
                    {demoLoading ? 'Matikan Loading' : 'Secondary Clay'}
                  </Button>
                  <Button variant="outline" leftIcon="bx-sliders">
                    Outline Ceramic
                  </Button>
                  <Button
                    variant="ghost"
                    leftIcon="bx-reset"
                    onClick={() => setClickCount(0)}
                  >
                    Ghost Soft
                  </Button>
                  <Button variant="danger" leftIcon="bx-trash" onClick={cancelSimulation}>
                    Danger 3D
                  </Button>
                  <Button variant="outline" disabled>
                    Disabled
                  </Button>
                </div>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-[var(--border-default)]">
                <p className="text-[0.8125rem] font-semibold text-[var(--text-muted)] m-0">
                  Ukuran & Salin Teks
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" size="sm">
                    Small
                  </Button>
                  <Button variant="primary" size="md">
                    Medium
                  </Button>
                  <Button variant="primary" size="lg">
                    Large
                  </Button>
                  <CopyButton text={`https://krt.id/${aliasValue || 'contoh7'}`} />
                </div>
              </div>
            </Card>
          </section>
        )}

        {/* ============================================================
            3. FORM & RECESSED CLAY INPUTS
            ============================================================ */}
        {showForms && (
          <section aria-labelledby="sec-forms" className="space-y-4">
            <h2 id="sec-forms">3. Input, Select, Textarea, Switch, Slider & Disclosure</h2>

            <Card variant="ceramic" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4 min-w-0">
                  <Input
                    label="Input Recessed dengan Prefix"
                    prefix="krt.id/"
                    value={aliasValue}
                    onChange={(e) => setAliasValue(e.target.value)}
                    placeholder="nama_tautan"
                    mono
                    error={aliasError}
                    hint="Permukaan cekung (concave) agar terasa berbeda dari tombol yang timbul."
                  />

                  <Switch
                    label="Tampilkan state error input"
                    checked={simulateError}
                    onChange={setSimulateError}
                  />

                  <Select
                    label="Select Kualitas Audio"
                    options={BITRATE_OPTIONS}
                    value={bitrate}
                    onChange={(e) => setBitrate(e.target.value)}
                  />
                </div>

                <div className="space-y-4 min-w-0">
                  <Textarea
                    label="Textarea dengan Live Counter"
                    value={qrText}
                    onChange={(e) => setQrText(e.target.value)}
                    maxLength={240}
                    showCount
                    rows={3}
                  />

                  <Slider
                    label="Slider Panjang Password"
                    min={8}
                    max={128}
                    value={passwordLength}
                    onChange={setPasswordLength}
                    valueDisplay={`${passwordLength} karakter`}
                  />
                </div>
              </div>

              <Disclosure
                title="Disclosure: Opsi Lanjutan"
                subtitle="Klik untuk membuka pengaturan tambahan"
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

        {/* ============================================================
            4. BADGES, ALERTS, PROGRESS, DROPZONE & BEFORE/AFTER
            ============================================================ */}
        {showMedia && (
          <section aria-labelledby="sec-media" className="space-y-5">
            <h2 id="sec-media">4. Badge, Alert, Progress, FileDropzone & Before/After</h2>

            {/* Badges */}
            <Card variant="ceramic" padding="sm" className="flex flex-wrap items-center gap-2.5">
              <PrivacyBadge mode="browser" />
              <PrivacyBadge mode="server" />
              <PrivacyBadge mode="public" />
              <Badge variant="success" icon="bx-check">
                Tersedia
              </Badge>
              <Badge variant="warning" icon="bx-error">
                Kontras Rendah
              </Badge>
              <Badge variant="neutral" icon="bx-cube">
                1080p HD
              </Badge>
            </Card>

            {/* Alerts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <Alert variant="info" title="Info">
                Model AI disimpan otomatis di cache browser setelah unduhan pertama.
              </Alert>
              <Alert variant="success" title="Sukses">
                Short URL berhasil dibuat dengan pengalihan HTTP 302.
              </Alert>
              <Alert variant="warning" title="Peringatan">
                Rasio kontras QR di bawah 3:1, gelapkan warna titik QR.
              </Alert>
              <Alert variant="error" title="Error">
                Domain tautan tidak cocok dengan platform yang dipilih.
              </Alert>
            </div>

            {/* ProgressBar */}
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon="bx-play"
                  disabled={isSimulating}
                  onClick={startSimulation}
                >
                  Simulasikan Progres
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    cancelSimulation();
                    setIsIndeterminate((prev) => !prev);
                  }}
                >
                  {isIndeterminate ? 'Mode Persen' : 'Mode Indeterminate'}
                </Button>
              </div>

              <ProgressBar
                value={isIndeterminate ? 'indeterminate' : progress}
                stageLabel={
                  isIndeterminate
                    ? 'Mengunduh model ONNX ke browser...'
                    : progress === 100
                      ? 'Selesai diproses di browser'
                      : 'Memproses media secara lokal...'
                }
                onCancel={cancelSimulation}
              />
            </div>

            {/* FileDropzone & BeforeAfterSlider */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
              <Card variant="ceramic" className="space-y-3">
                <h3 className="m-0">FileDropzone</h3>
                <FileDropzone
                  accept="image/png,image/jpeg,image/webp"
                  maxSizeBytes={5 * 1024 * 1024}
                  title="Tarik gambar JPG, PNG, atau WebP ke sini"
                  subtitle="Maksimal 5 MB, dibaca langsung di browser."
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
                    title="File terbaca"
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
                  <h3 className="m-0">Before / After Slider</h3>
                  <Switch
                    label="Papan catur"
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

            {/* EmptyState & Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <EmptyState
                icon="bx-link-alt"
                title="Belum ada data"
                description="Mulai dengan mengisi tautan atau memilih file untuk melihat hasil di sini."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setActiveTab('cards')}
                  >
                    Lihat Card
                  </Button>
                }
              />

              <Card variant="ceramic" className="space-y-3">
                <h3 className="m-0">Skeleton Placeholder</h3>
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
      </main>
    </div>
  );
}
