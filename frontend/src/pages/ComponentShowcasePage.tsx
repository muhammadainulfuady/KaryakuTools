import { useEffect, useMemo, useRef, useState } from 'react';
import { PrivacyBadge, ToolHeader } from '../components/layout';
import {
  Alert,
  Badge,
  BeforeAfterSlider,
  Button,
  CopyButton,
  Disclosure,
  EmptyState,
  FileDropzone,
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

const SHOWCASE_TABS: readonly TabItem[] = [
  { id: 'all', label: 'Semua', icon: 'bx-grid-alt' },
  { id: 'controls', label: 'Tombol & Form', icon: 'bx-slider-alt' },
  { id: 'feedback', label: 'Status & Progres', icon: 'bx-bell' },
  { id: 'media', label: 'File & Pratinjau', icon: 'bx-image' },
];

const BITRATE_OPTIONS = [
  { value: '128', label: '128 kbps (Ukuran hemat)' },
  { value: '192', label: '192 kbps (Seimbang)' },
  { value: '320', label: '320 kbps (Kualitas tertinggi)' },
];

// Sampel SVG geometris deterministik (tanpa foto palsu / R-23) untuk uji geser BeforeAfterSlider
const SAMPLE_BEFORE_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">' +
      '<rect width="800" height="500" fill="#d6d3cb"/>' +
      '<rect x="90" y="70" width="620" height="360" rx="18" fill="#8a867c" opacity="0.45"/>' +
      '<circle cx="290" cy="250" r="105" fill="#4f4e49" opacity="0.55"/>' +
      '<rect x="430" y="165" width="210" height="170" rx="12" fill="#64625c" opacity="0.6"/>' +
      '<text x="400" y="468" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#4f4e49">Sampel Resolusi Awal (Sebelum)</text>' +
      '</svg>',
  );

const SAMPLE_AFTER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">' +
      '<circle cx="290" cy="250" r="105" fill="#0f6b5d"/>' +
      '<rect x="430" y="165" width="210" height="170" rx="12" fill="#b45309"/>' +
      '<circle cx="290" cy="250" r="46" fill="#faf9f6"/>' +
      '<rect x="475" y="210" width="120" height="80" rx="8" fill="#faf9f6"/>' +
      '<text x="400" y="468" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="600" fill="#0f6b5d">Sampel Hasil Bersih (Sesudah)</text>' +
      '</svg>',
  );

const SWATCHES = [
  { name: 'Kanvas', token: '--bg-canvas', hexLight: '#FAF9F6', hexDark: '#111211' },
  { name: 'Permukaan', token: '--bg-surface', hexLight: '#FFFFFF', hexDark: '#191B19' },
  { name: 'Aksen Utama', token: '--accent-primary', hexLight: '#0F6B5D', hexDark: '#2DD4BF' },
  { name: 'Aksen Sekunder', token: '--signal-amber', hexLight: '#B45309', hexDark: '#F59E0B' },
];

export function ComponentShowcasePage() {
  const [activeTab, setActiveTab] = useState('all');

  // State interaktif Tombol & Form
  const [clickCount, setClickCount] = useState(0);
  const [demoLoading, setDemoLoading] = useState(false);
  const [aliasValue, setAliasValue] = useState('soal_praktikum');
  const [simulateError, setSimulateError] = useState(false);
  const [qrText, setQrText] = useState('https://krt.id/soal_praktikum');
  const [bitrate, setBitrate] = useState('192');
  const [useUppercase, setUseUppercase] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [avoidSimilar, setAvoidSimilar] = useState(false);
  const [passwordLength, setPasswordLength] = useState(20);

  // State interaktif Progres & Media
  const [progress, setProgress] = useState(42);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isIndeterminate, setIsIndeterminate] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; sizeKb: number } | null>(
    null,
  );
  const [showCheckerboard, setShowCheckerboard] = useState(true);
  const [alertDismissed, setAlertDismissed] = useState(false);

  const progressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.title = 'Katalog Komponen UI | KaryakuTools';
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
    }, 350);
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

  const showControls = activeTab === 'all' || activeTab === 'controls';
  const showFeedback = activeTab === 'all' || activeTab === 'feedback';
  const showMedia = activeTab === 'all' || activeTab === 'media';

  return (
    <div className="space-y-8">
      <ToolHeader
        title="Katalog Komponen UI"
        description="Tinjau seluruh komponen dasar, tipografi, kontras tema terang/gelap, dan perilaku responsif KaryakuTools sebelum masuk ke halaman 9 alat."
        privacyMode="browser"
      />

      {/* Filter kategori nyata (bukan placebo) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Tabs
          items={SHOWCASE_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          ariaLabel="Filter bagian katalog komponen"
        />
        <p className="text-[0.8125rem] text-[var(--text-muted)] m-0">
          Gunakan tombol tema di pojok kanan atas untuk mengecek Light dan Dark Mode.
        </p>
      </div>

      {/* Palet & Identitas Visual */}
      {activeTab === 'all' && (
        <section
          aria-labelledby="heading-tokens"
          className="p-5 sm:p-6 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] space-y-5"
        >
          <div className="space-y-1">
            <h2 id="heading-tokens">Palet Warna, Lencana & Tipografi</h2>
            <p className="text-[0.875rem] text-[var(--text-secondary)] m-0">
              Warm Paper dan Deep Forest Teal dengan rasio kontras WCAG AA serta IBM Plex Mono khusus data.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className="flex items-center gap-3 p-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-canvas)]"
              >
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-[var(--radius-sm)] border border-[var(--border-strong)] shrink-0"
                  style={{ backgroundColor: `var(${swatch.token})` }}
                />
                <div className="min-w-0">
                  <p className="text-[0.875rem] font-semibold text-[var(--text-primary)] truncate m-0">
                    {swatch.name}
                  </p>
                  <p className="text-[0.75rem] font-mono-data text-[var(--text-muted)] truncate m-0">
                    {swatch.hexLight} / {swatch.hexDark}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-default)]">
            <PrivacyBadge mode="browser" />
            <PrivacyBadge mode="server" />
            <PrivacyBadge mode="public" />
            <Badge variant="success" icon="bx-check">
              Tersedia
            </Badge>
            <Badge variant="warning" icon="bx-error">
              Kontras Rendah
            </Badge>
          </div>
        </section>
      )}

      {/* Seksi 1: Tombol & Form */}
      {showControls && (
        <section
          aria-labelledby="heading-controls"
          className="p-5 sm:p-6 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] space-y-6"
        >
          <div className="space-y-1">
            <h2 id="heading-controls">Tombol, Salin & Kontrol Form</h2>
            <p className="text-[0.875rem] text-[var(--text-secondary)] m-0">
              Seluruh kontrol memenuhi target sentuh minimal 44x44px, label eksplisit, dan dukungan keyboard.
            </p>
          </div>

          {/* Button & CopyButton */}
          <div className="space-y-3">
            <h3 className="text-[0.9375rem] font-semibold">Varian Tombol</h3>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="primary"
                leftIcon="bx-link"
                loading={demoLoading}
                loadingText="Memproses..."
                onClick={() => setClickCount((c) => c + 1)}
              >
                Perpendek URL ({clickCount})
              </Button>
              <Button
                variant="secondary"
                leftIcon="bx-refresh"
                onClick={() => setDemoLoading((prev) => !prev)}
              >
                {demoLoading ? 'Matikan Loading' : 'Uji State Loading'}
              </Button>
              <Button
                variant="ghost"
                leftIcon="bx-reset"
                onClick={() => setClickCount(0)}
              >
                Reset Hitungan
              </Button>
              <Button variant="danger" leftIcon="bx-trash" onClick={cancelSimulation}>
                Hentikan Proses
              </Button>
              <Button variant="secondary" disabled>
                Nonaktif
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] border border-[var(--border-default)]">
              <code className="text-[var(--text-mono)] font-medium text-[var(--text-primary)] break-all">
                https://krt.id/{aliasValue || 'contoh7'}
              </code>
              <CopyButton text={`https://krt.id/${aliasValue || 'contoh7'}`} />
            </div>
          </div>

          {/* Form Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[var(--border-default)]">
            <div className="space-y-4 min-w-0">
              <Input
                label="Custom Alias Short URL"
                prefix="krt.id/"
                value={aliasValue}
                onChange={(e) => setAliasValue(e.target.value)}
                placeholder="nama_tautan"
                mono
                error={aliasError}
                hint="Huruf, angka, garis bawah, atau tanda hubung (3 sampai 64 karakter)."
              />

              <Switch
                label="Simulasikan error alias bentrok"
                description="Menampilkan status validasi dengan ikon dan teks."
                checked={simulateError}
                onChange={setSimulateError}
              />

              <Select
                label="Kualitas Audio MP3"
                options={BITRATE_OPTIONS}
                value={bitrate}
                onChange={(e) => setBitrate(e.target.value)}
                hint={`Dipilih saat ini: ${bitrate} kbps`}
              />
            </div>

            <div className="space-y-4 min-w-0">
              <Textarea
                label="Konten Teks atau URL untuk QR Code"
                value={qrText}
                onChange={(e) => setQrText(e.target.value)}
                maxLength={240}
                showCount
                rows={3}
                placeholder="Tempel tautan atau teks di sini..."
              />

              <Slider
                label="Panjang Password"
                min={8}
                max={128}
                value={passwordLength}
                onChange={setPasswordLength}
                valueDisplay={`${passwordLength} karakter`}
              />
            </div>
          </div>

          {/* Progressive Disclosure */}
          <Disclosure
            title="Opsi Lanjutan (Progressive Disclosure)"
            subtitle="Pengaturan tambahan dilipat secara default agar area kerja utama tetap ringkas."
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
              <Switch
                label="Hindari mirip (0/O, 1/l)"
                checked={avoidSimilar}
                onChange={setAvoidSimilar}
              />
            </div>
          </Disclosure>
        </section>
      )}

      {/* Seksi 2: Status, Progres & State */}
      {showFeedback && (
        <section
          aria-labelledby="heading-feedback"
          className="p-5 sm:p-6 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] space-y-6"
        >
          <div className="space-y-1">
            <h2 id="heading-feedback">Status, Progres & State Data</h2>
            <p className="text-[0.875rem] text-[var(--text-secondary)] m-0">
              Setiap kondisi menampilkan warna, ikon Boxicons, pesan penyebab, dan langkah lanjut.
            </p>
          </div>

          {/* ProgressBar interaktif */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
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
                variant="secondary"
                size="sm"
                onClick={() => {
                  cancelSimulation();
                  setIsIndeterminate((prev) => !prev);
                }}
              >
                {isIndeterminate ? 'Kembali ke Persen' : 'Mode Indeterminate'}
              </Button>
            </div>

            <ProgressBar
              value={isIndeterminate ? 'indeterminate' : progress}
              stageLabel={
                isIndeterminate
                  ? 'Mengunduh model ONNX ke cache browser...'
                  : progress === 100
                    ? 'Proses selesai di browser'
                    : 'Memproses frame gambar secara lokal...'
              }
              detailText="File Anda tidak diunggah ke server. Klik Batal kapan saja untuk menghentikan."
              onCancel={cancelSimulation}
            />
          </div>

          {/* Alerts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <Alert variant="info" title="Model tersimpan di cache browser">
              Penggunaan kedua berjalan langsung tanpa mengunduh ulang model AI.
            </Alert>
            <Alert variant="success" title="Short URL berhasil dibuat">
              Tautan langsung aktif dengan pengalihan HTTP 302 tanpa pelacakan.
            </Alert>
            <Alert variant="warning" title="Kontras warna QR terlalu rendah">
              Rasio kontras kurang dari 3:1. Gelapkan warna titik QR agar mudah dipindai kamera.
            </Alert>
            {!alertDismissed ? (
              <Alert
                variant="error"
                title="Tautan tidak dikenali"
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setAlertDismissed(true)}
                  >
                    Tutup
                  </Button>
                }
              >
                Pastikan tautan berasal dari domain resmi TikTok, YouTube, atau CapCut.
              </Alert>
            ) : (
              <Alert
                variant="info"
                title="Peringatan ditutup"
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setAlertDismissed(false)}
                  >
                    Tampilkan Lagi
                  </Button>
                }
              >
                Klik Tampilkan Lagi untuk menguji state error kembali.
              </Alert>
            )}
          </div>

          {/* EmptyState & Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[var(--border-default)]">
            <EmptyState
              icon="bx-link-alt"
              title="Belum ada tautan yang diperpendek"
              description="Tempel URL tujuan pada kolom di atas lalu klik Perpendek URL untuk membuat tautan pertama."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveTab('controls')}
                >
                  Ke Contoh Form
                </Button>
              }
            />

            <div className="p-5 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-canvas)] space-y-3">
              <p className="text-[0.875rem] font-semibold text-[var(--text-primary)] m-0">
                Skeleton Placeholder (Anti-CLS)
              </p>
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-11 w-28" />
                <Skeleton className="h-11 w-24" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Seksi 3: FileDropzone & BeforeAfterSlider */}
      {showMedia && (
        <section
          aria-labelledby="heading-media"
          className="p-5 sm:p-6 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] space-y-6"
        >
          <div className="space-y-1">
            <h2 id="heading-media">Unggah File Lokal & Perbandingan Gambar</h2>
            <p className="text-[0.875rem] text-[var(--text-secondary)] m-0">
              Komponen untuk alat Remove Background, Video ke MP3, dan Perbesar Gambar HD/4K.
            </p>
          </div>

          <div className="space-y-3">
            <FileDropzone
              accept="image/png,image/jpeg,image/webp"
              maxSizeBytes={5 * 1024 * 1024}
              title="Tarik gambar JPG, PNG, atau WebP ke sini"
              subtitle="Batas contoh 5 MB. File dibaca langsung di memori browser, tidak diunggah."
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
                title="File terbaca di browser"
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                  >
                    Hapus
                  </Button>
                }
              >
                <span className="font-mono-data">{selectedFile.name}</span> (
                {selectedFile.sizeKb} KB) siap diproses lokal.
              </Alert>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-[var(--border-default)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-[0.9375rem] font-semibold m-0">
                Before / After Slider (Mouse, Sentuh, dan Panah Keyboard)
              </h3>
              <Switch
                label="Latar papan catur transparan"
                checked={showCheckerboard}
                onChange={setShowCheckerboard}
              />
            </div>

            <BeforeAfterSlider
              beforeSrc={SAMPLE_BEFORE_SVG}
              afterSrc={SAMPLE_AFTER_SVG}
              beforeLabel="Sebelum"
              afterLabel="Sesudah"
              checkerboard={showCheckerboard}
            />
          </div>
        </section>
      )}
    </div>
  );
}
