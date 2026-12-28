import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
  type ButtonSize,
  type CardVariant,
} from '../components/ui';
import { cn } from '../utils/cn';

type ComponentCategoryId = 'actions' | 'forms' | 'feedback' | 'media';

interface ComponentDocEntry {
  id: string;
  name: string;
  category: ComponentCategoryId;
  categoryLabel: string;
  variantCountLabel: string;
  summary: string;
}

const CATEGORIES: ReadonlyArray<{ id: ComponentCategoryId; label: string }> = [
  { id: 'actions', label: 'Aksi & Kartu' },
  { id: 'forms', label: 'Form & Kontrol' },
  { id: 'feedback', label: 'Status & Umpan Balik' },
  { id: 'media', label: 'Media & State' },
];

const COMPONENT_DOCS: readonly ComponentDocEntry[] = [
  {
    id: 'button',
    name: 'Button',
    category: 'actions',
    categoryLabel: 'Aksi & Kartu',
    variantCountLabel: '6 varian',
    summary: 'Tombol tekan taktil 2D dengan efek klik mekanis, ukuran sm/md/lg, dan state loading.',
  },
  {
    id: 'card',
    name: 'Card',
    category: 'actions',
    categoryLabel: 'Aksi & Kartu',
    variantCountLabel: '4 varian',
    summary: 'Wadah matte pastel (putih, biru langit, mint, mentega) dengan garis tepi tegas dan bayangan padat.',
  },
  {
    id: 'copy-button',
    name: 'CopyButton',
    category: 'actions',
    categoryLabel: 'Aksi & Kartu',
    variantCountLabel: '2 state',
    summary: 'Tombol salin teks instan ke papan klip dengan umpan balik Tersalin otomatis.',
  },
  {
    id: 'input',
    name: 'Input',
    category: 'forms',
    categoryLabel: 'Form & Kontrol',
    variantCountLabel: '3 state',
    summary: 'Kolom teks dengan dukungan awalan (prefix), petunjuk, dan banner pesan kesalahan taktil.',
  },
  {
    id: 'select',
    name: 'Select',
    category: 'forms',
    categoryLabel: 'Form & Kontrol',
    variantCountLabel: 'Base UI',
    summary: 'Menu pilihan mengambang dengan posisi otomatis dan dukungan keyboard penuh.',
  },
  {
    id: 'textarea',
    name: 'Textarea',
    category: 'forms',
    categoryLabel: 'Form & Kontrol',
    variantCountLabel: 'Live count',
    summary: 'Area teks multi-baris dengan penghitung jumlah karakter secara langsung.',
  },
  {
    id: 'switch',
    name: 'Switch',
    category: 'forms',
    categoryLabel: 'Form & Kontrol',
    variantCountLabel: 'Base UI',
    summary: 'Sakelar aktif/nonaktif dengan target sentuh luas dan label yang mudah dibaca.',
  },
  {
    id: 'slider',
    name: 'Slider',
    category: 'forms',
    categoryLabel: 'Form & Kontrol',
    variantCountLabel: 'Base UI',
    summary: 'Penggeser nilai rentang dengan tampilan angka aktif dan dukungan sentuhan serta keyboard.',
  },
  {
    id: 'tabs',
    name: 'Tabs',
    category: 'forms',
    categoryLabel: 'Form & Kontrol',
    variantCountLabel: 'Base UI',
    summary: 'Navigasi tab kategori dengan perpindahan tombol panah kanan dan kiri.',
  },
  {
    id: 'disclosure',
    name: 'Disclosure',
    category: 'forms',
    categoryLabel: 'Form & Kontrol',
    variantCountLabel: 'Base UI',
    summary: 'Panel lipat untuk menyembunyikan pengaturan lanjutan agar layar tetap ringkas.',
  },
  {
    id: 'badge',
    name: 'Badge & PrivacyBadge',
    category: 'feedback',
    categoryLabel: 'Status & Umpan Balik',
    variantCountLabel: '5 varian',
    summary: 'Label status ringkas dengan ikon untuk menandai kategori dan kondisi alat.',
  },
  {
    id: 'info-tooltip',
    name: 'InfoTooltip',
    category: 'feedback',
    categoryLabel: 'Status & Umpan Balik',
    variantCountLabel: 'Base UI',
    summary: 'Tombol info (i) untuk menampilkan penjelasan singkat tanpa memenuhi isi kartu.',
  },
  {
    id: 'alert',
    name: 'Alert',
    category: 'feedback',
    categoryLabel: 'Status & Umpan Balik',
    variantCountLabel: '4 varian',
    summary: 'Kotak pesan Info, Berhasil, Perhatian, dan Kesalahan dengan ikon kontras tinggi.',
  },
  {
    id: 'progress',
    name: 'ProgressBar',
    category: 'feedback',
    categoryLabel: 'Status & Umpan Balik',
    variantCountLabel: '2 mode',
    summary: 'Indikator proses persen atau mode menunggu dengan tombol Batal terintegrasi.',
  },
  {
    id: 'dropzone',
    name: 'FileDropzone',
    category: 'media',
    categoryLabel: 'Media & State',
    variantCountLabel: 'Drag & drop',
    summary: 'Area pilih file dengan dukungan tarik-lepas dan pemeriksaan batas ukuran otomatis.',
  },
  {
    id: 'before-after',
    name: 'BeforeAfterSlider',
    category: 'media',
    categoryLabel: 'Media & State',
    variantCountLabel: 'Interaktif',
    summary: 'Perbandingan gambar sebelum dan sesudah dengan geseran mouse, sentuh, dan keyboard.',
  },
  {
    id: 'empty-state',
    name: 'EmptyState & Skeleton',
    category: 'media',
    categoryLabel: 'Media & State',
    variantCountLabel: '2 pola',
    summary: 'Tampilan saat data belum tersedia serta kerangka memuat agar tata letak tidak melonjak.',
  },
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
      '<rect x="90" y="70" width="620" height="360" rx="20" fill="#94b0d8" opacity="0.45"/>' +
      '<circle cx="290" cy="250" r="105" fill="#64748b" opacity="0.55"/>' +
      '<rect x="430" y="165" width="210" height="170" rx="14" fill="#7c93b5" opacity="0.6"/>' +
      '<text x="400" y="468" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#334155">Sampel Awal (Sebelum)</text>' +
      '</svg>',
  );

const SAMPLE_AFTER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">' +
      '<circle cx="290" cy="250" r="105" fill="#2563eb"/>' +
      '<rect x="430" y="165" width="210" height="170" rx="14" fill="#15803d"/>' +
      '<circle cx="290" cy="250" r="46" fill="#ffffff"/>' +
      '<rect x="475" y="210" width="120" height="80" rx="10" fill="#ffffff"/>' +
      '<text x="400" y="468" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="600" fill="#15803d">Sampel Bersih (Sesudah)</text>' +
      '</svg>',
  );

function CodeSnippetCard({ code }: { code: string }) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const isCopied = copiedCode === code;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2000);
    } catch {
      setCopiedCode(null);
    }
  }

  return (
    <div
      style={{ boxShadow: 'var(--shadow-card)' }}
      className="overflow-hidden rounded-[var(--radius-card)] border-2 border-[var(--ink-border)] bg-[var(--code-bg)]"
    >
      <div className="flex items-center justify-between gap-3 border-b-2 border-[#334155] bg-[var(--code-header)] px-4 py-3 sm:px-5">
        <span className="inline-flex items-center gap-2 text-[0.75rem] font-bold uppercase tracking-wide text-[#e2e8f0]">
          <i className="bx bx-code-alt text-[1.05rem] text-[#86efac]" aria-hidden="true" />
          Kode Penggunaan (TSX)
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] border border-[#64748b] bg-[#334155] px-3 py-1.5 text-[0.75rem] font-bold text-[#ffffff] hover:bg-[#475569] transition-colors"
        >
          <i
            className={cn(
              'bx text-[0.95rem]',
              isCopied ? 'bx-check text-[#86efac]' : 'bx-copy',
            )}
            aria-hidden="true"
          />
          <span>{isCopied ? 'Tersalin' : 'Salin Kode'}</span>
        </button>
      </div>
      <pre className="m-0 overflow-x-auto p-4 sm:p-5 font-mono-data text-[0.8125rem] leading-relaxed text-[var(--code-text)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function ComponentPlayground({ componentId }: { componentId: string }) {
  const [btnSize, setBtnSize] = useState<ButtonSize>('md');
  const [btnLoading, setBtnLoading] = useState(false);
  const [btnDisabled, setBtnDisabled] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  const [cardVariant, setCardVariant] = useState<CardVariant>('sky');
  const [cardInteractive, setCardInteractive] = useState(true);

  const [aliasValue, setAliasValue] = useState('soal_praktikum');
  const [showInputError, setShowInputError] = useState(false);
  const [bitrate, setBitrate] = useState('192');
  const [qrText, setQrText] = useState('https://krt.id/soal_praktikum');
  const [switchChecked, setSwitchChecked] = useState(true);
  const [sliderVal, setSliderVal] = useState(20);
  const [tabVal, setTabVal] = useState('video');

  const [progress, setProgress] = useState(60);
  const [isWaiting, setIsWaiting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; sizeKb: number } | null>(
    null,
  );
  const [checkerboard, setCheckerboard] = useState(true);

  const content = useMemo((): { preview: ReactNode; code: string } => {
    switch (componentId) {
      case 'button': {
        const flags = [
          btnSize !== 'md' ? `size="${btnSize}"` : null,
          btnLoading ? 'loading' : null,
          btnDisabled ? 'disabled' : null,
        ]
          .filter(Boolean)
          .join(' ');
        const flagStr = flags ? ` ${flags}` : '';

        return {
          preview: (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[var(--border-default)]">
                <span className="text-[0.75rem] font-bold uppercase tracking-wide text-[var(--text-muted)] mr-1">
                  Ukuran:
                </span>
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <Button
                    key={sz}
                    size="sm"
                    variant={btnSize === sz ? 'primary' : 'outline'}
                    onClick={() => setBtnSize(sz)}
                  >
                    {sz}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant={btnLoading ? 'secondary' : 'outline'}
                  onClick={() => setBtnLoading((v) => !v)}
                >
                  loading: {String(btnLoading)}
                </Button>
                <Button
                  size="sm"
                  variant={btnDisabled ? 'secondary' : 'outline'}
                  onClick={() => setBtnDisabled((v) => !v)}
                >
                  disabled: {String(btnDisabled)}
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  size={btnSize}
                  variant="primary"
                  loading={btnLoading}
                  disabled={btnDisabled}
                  leftIcon="bx-link"
                  onClick={() => setClickCount((c) => c + 1)}
                >
                  Perpendek ({clickCount})
                </Button>
                <Button
                  size={btnSize}
                  variant="success"
                  loading={btnLoading}
                  disabled={btnDisabled}
                  leftIcon="bx-check"
                  onClick={() => setClickCount((c) => c + 1)}
                >
                  Unduh Hasil
                </Button>
                <Button
                  size={btnSize}
                  variant="secondary"
                  loading={btnLoading}
                  disabled={btnDisabled}
                >
                  Sekunder
                </Button>
                <Button
                  size={btnSize}
                  variant="outline"
                  loading={btnLoading}
                  disabled={btnDisabled}
                >
                  Batal
                </Button>
                <Button
                  size={btnSize}
                  variant="ghost"
                  loading={btnLoading}
                  disabled={btnDisabled}
                >
                  Lihat Detail
                </Button>
                <Button
                  size={btnSize}
                  variant="danger"
                  loading={btnLoading}
                  disabled={btnDisabled}
                  leftIcon="bx-trash"
                >
                  Hapus
                </Button>
              </div>
            </div>
          ),
          code: `import { Button } from '../components/ui';

<Button variant="primary"${flagStr} leftIcon="bx-link">
  Perpendek
</Button>
<Button variant="success"${flagStr} leftIcon="bx-check">
  Unduh Hasil
</Button>
<Button variant="secondary"${flagStr}>Sekunder</Button>
<Button variant="outline"${flagStr}>Batal</Button>
<Button variant="ghost"${flagStr}>Lihat Detail</Button>
<Button variant="danger"${flagStr} leftIcon="bx-trash">
  Hapus
</Button>`,
        };
      }

      case 'card': {
        return {
          preview: (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[var(--border-default)]">
                <span className="text-[0.75rem] font-bold uppercase tracking-wide text-[var(--text-muted)] mr-1">
                  Varian:
                </span>
                {(['ceramic', 'sky', 'mint', 'butter'] as const).map((v) => (
                  <Button
                    key={v}
                    size="sm"
                    variant={cardVariant === v ? 'primary' : 'outline'}
                    onClick={() => setCardVariant(v)}
                  >
                    {v}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant={cardInteractive ? 'secondary' : 'outline'}
                  onClick={() => setCardInteractive((p) => !p)}
                >
                  interactive: {String(cardInteractive)}
                </Button>
              </div>

              <div className="max-w-sm">
                <Card
                  variant={cardVariant}
                  interactive={cardInteractive}
                  className="flex flex-col justify-between gap-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center justify-center w-11 h-11 rounded-[12px] border-2 border-[var(--ink-border)] bg-[#2563eb] text-[#ffffff]"
                      >
                        <i className="bx bx-link text-[1.35rem]" />
                      </span>
                      <h3 className="m-0">Short URL</h3>
                    </div>
                    <InfoTooltip
                      label="Info Short URL"
                      content="Buat tautan pendek dengan nama pilihan sendiri, gratis tanpa daftar akun."
                    />
                  </div>
                  <p className="font-mono-data text-[1.0625rem] font-bold text-[var(--text-primary)] m-0">
                    krt.id/soal_uas
                  </p>
                  <Button variant="primary" size="sm" fullWidth>
                    Buka Alat
                  </Button>
                </Card>
              </div>
            </div>
          ),
          code: `import { Button, Card, InfoTooltip } from '../components/ui';

<Card variant="${cardVariant}"${cardInteractive ? ' interactive' : ''} className="flex flex-col gap-5">
  <div className="flex items-start justify-between gap-2">
    <h3>Short URL</h3>
    <InfoTooltip
      label="Info Short URL"
      content="Buat tautan pendek dengan nama pilihan sendiri, gratis tanpa daftar akun."
    />
  </div>
  <Button variant="primary" size="sm" fullWidth>
    Buka Alat
  </Button>
</Card>`,
        };
      }

      case 'copy-button':
        return {
          preview: (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-[12px] border-2 border-[var(--ink-border)] bg-[var(--bg-subtle)]">
              <code className="text-[var(--text-mono)] font-bold text-[var(--text-primary)]">
                https://krt.id/soal_praktikum
              </code>
              <CopyButton text="https://krt.id/soal_praktikum" />
            </div>
          ),
          code: `import { CopyButton } from '../components/ui';

<CopyButton
  text="https://krt.id/soal_praktikum"
  label="Salin"
  copiedLabel="Tersalin"
/>`,
        };

      case 'input':
        return {
          preview: (
            <div className="space-y-4 max-w-md">
              <Switch
                label="Aktifkan contoh pesan kesalahan"
                checked={showInputError}
                onChange={setShowInputError}
              />
              <Input
                label="Nama Tautan Pendek"
                prefix="krt.id/"
                value={aliasValue}
                onChange={(e) => setAliasValue(e.target.value)}
                mono
                error={
                  showInputError
                    ? 'Nama tautan "soal_praktikum" sudah dipakai. Coba nama lain.'
                    : undefined
                }
                hint="Gunakan huruf, angka, garis bawah, atau tanda hubung."
              />
            </div>
          ),
          code: `import { Input } from '../components/ui';

<Input
  label="Nama Tautan Pendek"
  prefix="krt.id/"
  value={alias}
  onChange={(e) => setAlias(e.target.value)}
  mono${showInputError ? '\n  error=\'Nama tautan "soal_praktikum" sudah dipakai. Coba nama lain.\'' : '\n  hint="Gunakan huruf, angka, garis bawah, atau tanda hubung."'}
/>`,
        };

      case 'select':
        return {
          preview: (
            <div className="max-w-md">
              <Select
                label="Kualitas Suara MP3"
                options={BITRATE_OPTIONS}
                value={bitrate}
                onChange={setBitrate}
                hint={`Pilihan aktif: ${bitrate} kbps`}
              />
            </div>
          ),
          code: `import { Select } from '../components/ui';

<Select
  label="Kualitas Suara MP3"
  value="${bitrate}"
  onChange={setBitrate}
  options={[
    { value: '128', label: '128 kbps (Ukuran hemat)' },
    { value: '192', label: '192 kbps (Seimbang)' },
    { value: '320', label: '320 kbps (Suara paling jernih)' },
  ]}
/>`,
        };

      case 'textarea':
        return {
          preview: (
            <div className="max-w-lg">
              <Textarea
                label="Teks atau Tautan untuk QR Code"
                value={qrText}
                onChange={(e) => setQrText(e.target.value)}
                maxLength={240}
                showCount
                rows={3}
              />
            </div>
          ),
          code: `import { Textarea } from '../components/ui';

<Textarea
  label="Teks atau Tautan untuk QR Code"
  value={text}
  onChange={(e) => setText(e.target.value)}
  maxLength={240}
  showCount
  rows={3}
/>`,
        };

      case 'switch':
        return {
          preview: (
            <div className="max-w-md">
              <Switch
                label="Sertakan simbol khusus (!@#$)"
                description="Membuat kata sandi lebih sulit ditebak."
                checked={switchChecked}
                onChange={setSwitchChecked}
              />
            </div>
          ),
          code: `import { Switch } from '../components/ui';

<Switch
  label="Sertakan simbol khusus (!@#$)"
  description="Membuat kata sandi lebih sulit ditebak."
  checked={${String(switchChecked)}}
  onChange={setIncludeSymbols}
/>`,
        };

      case 'slider':
        return {
          preview: (
            <div className="max-w-md">
              <Slider
                label="Panjang Kata Sandi"
                min={8}
                max={128}
                value={sliderVal}
                onChange={setSliderVal}
                valueDisplay={`${sliderVal} karakter`}
              />
            </div>
          ),
          code: `import { Slider } from '../components/ui';

<Slider
  label="Panjang Kata Sandi"
  min={8}
  max={128}
  value={${sliderVal}}
  onChange={setLength}
  valueDisplay="${sliderVal} karakter"
/>`,
        };

      case 'tabs':
        return {
          preview: (
            <div className="space-y-4">
              <Tabs
                ariaLabel="Format unduhan"
                activeId={tabVal}
                onChange={setTabVal}
                items={[
                  { id: 'video', label: 'Video MP4', icon: 'bx-video', count: 5 },
                  { id: 'audio', label: 'Audio MP3', icon: 'bx-music', count: 3 },
                ]}
              />
              <p className="text-[0.875rem] text-[var(--text-secondary)] m-0">
                Tab aktif saat ini: <strong className="font-mono-data">{tabVal}</strong>
              </p>
            </div>
          ),
          code: `import { Tabs } from '../components/ui';

<Tabs
  ariaLabel="Format unduhan"
  activeId="${tabVal}"
  onChange={setTab}
  items={[
    { id: 'video', label: 'Video MP4', icon: 'bx-video', count: 5 },
    { id: 'audio', label: 'Audio MP3', icon: 'bx-music', count: 3 },
  ]}
/>`,
        };

      case 'disclosure':
        return {
          preview: (
            <div className="max-w-lg">
              <Disclosure
                title="Pengaturan Lanjutan"
                subtitle="Klik untuk membuka pilihan tambahan"
              >
                <p className="text-[0.875rem] text-[var(--text-secondary)] m-0">
                  Isi pengaturan tambahan yang hanya perlu dibuka saat dibutuhkan.
                </p>
              </Disclosure>
            </div>
          ),
          code: `import { Disclosure } from '../components/ui';

<Disclosure
  title="Pengaturan Lanjutan"
  subtitle="Klik untuk membuka pilihan tambahan"
>
  <p>Isi pengaturan tambahan...</p>
</Disclosure>`,
        };

      case 'badge':
        return {
          preview: (
            <div className="flex flex-wrap items-center gap-2.5">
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
            </div>
          ),
          code: `import { PrivacyBadge } from '../components/layout';
import { Badge } from '../components/ui';

<PrivacyBadge mode="browser" />
<PrivacyBadge mode="server" />
<Badge variant="success" icon="bx-check">Tersedia</Badge>
<Badge variant="warning" icon="bx-error">Warna Kurang Jelas</Badge>`,
        };

      case 'info-tooltip':
        return {
          preview: (
            <div className="flex items-center gap-3">
              <span className="text-[0.9375rem] font-bold">Klik tombol info di samping:</span>
              <InfoTooltip
                label="Penjelasan privasi"
                content="Foto Anda diproses langsung di perangkat dan tidak dikirim ke mana pun."
                align="start"
              />
            </div>
          ),
          code: `import { InfoTooltip } from '../components/ui';

<InfoTooltip
  label="Penjelasan privasi"
  content="Foto Anda diproses langsung di perangkat dan tidak dikirim ke mana pun."
/>`,
        };

      case 'alert':
        return {
          preview: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Alert variant="info" title="Info">
                Pemakaian berikutnya akan lebih cepat karena file pendukung sudah tersimpan di perangkat Anda.
              </Alert>
              <Alert variant="success" title="Berhasil">
                Tautan pendek Anda sudah dibuat dan siap dibagikan.
              </Alert>
              <Alert variant="warning" title="Perhatian">
                Warna QR terlalu tipis untuk dipindai kamera.
              </Alert>
              <Alert variant="error" title="Tautan tidak sesuai">
                Pastikan tautan berasal dari TikTok, YouTube, atau CapCut.
              </Alert>
            </div>
          ),
          code: `import { Alert } from '../components/ui';

<Alert variant="info" title="Info">Pesan informasi.</Alert>
<Alert variant="success" title="Berhasil">Tautan pendek siap dibagikan.</Alert>
<Alert variant="warning" title="Perhatian">Warna QR terlalu tipis.</Alert>
<Alert variant="error" title="Tautan tidak sesuai">Periksa ulang tautan Anda.</Alert>`,
        };

      case 'progress':
        return {
          preview: (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    setIsWaiting(false);
                    setProgress((p) => (p >= 100 ? 20 : Math.min(100, p + 20)));
                  }}
                >
                  Tambah +20%
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsWaiting((w) => !w)}
                >
                  {isWaiting ? 'Mode Persen' : 'Mode Menunggu'}
                </Button>
              </div>
              <ProgressBar
                value={isWaiting ? 'indeterminate' : progress}
                stageLabel={
                  isWaiting
                    ? 'Menyiapkan alat di perangkat Anda...'
                    : 'Sedang memproses file Anda...'
                }
                onCancel={() => {
                  setIsWaiting(false);
                  setProgress(0);
                }}
              />
            </div>
          ),
          code: `import { ProgressBar } from '../components/ui';

<ProgressBar
  value={${isWaiting ? '"indeterminate"' : progress}}
  stageLabel="Sedang memproses file Anda..."
  onCancel={handleCancel}
/>`,
        };

      case 'dropzone':
        return {
          preview: (
            <div className="space-y-3 max-w-lg">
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
                <Alert variant="success" title="File siap diproses">
                  {selectedFile.name} ({selectedFile.sizeKb} KB)
                </Alert>
              )}
            </div>
          ),
          code: `import { FileDropzone } from '../components/ui';

<FileDropzone
  accept="image/png,image/jpeg,image/webp"
  maxSizeBytes={5 * 1024 * 1024}
  buttonLabel="Pilih Gambar"
  onFileSelect={(file) => handleFile(file)}
/>`,
        };

      case 'before-after':
        return {
          preview: (
            <div className="space-y-3 max-w-xl">
              <Switch
                label="Tampilkan latar transparan"
                checked={checkerboard}
                onChange={setCheckerboard}
              />
              <BeforeAfterSlider
                beforeSrc={SAMPLE_BEFORE_SVG}
                afterSrc={SAMPLE_AFTER_SVG}
                checkerboard={checkerboard}
              />
            </div>
          ),
          code: `import { BeforeAfterSlider } from '../components/ui';

<BeforeAfterSlider
  beforeSrc={beforeImageUrl}
  afterSrc={afterImageUrl}
  checkerboard={${String(checkerboard)}}
/>`,
        };

      default:
        return {
          preview: (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <EmptyState
                icon="bx-link-alt"
                title="Belum ada hasil"
                description="Masukkan tautan atau pilih file terlebih dahulu untuk mulai memproses."
                action={
                  <Button variant="secondary" size="sm">
                    Mulai Sekarang
                  </Button>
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
          ),
          code: `import { EmptyState, Skeleton } from '../components/ui';

<EmptyState
  icon="bx-link-alt"
  title="Belum ada hasil"
  description="Masukkan tautan atau pilih file terlebih dahulu."
/>

<Skeleton className="h-5 w-2/3" />`,
        };
    }
  }, [
    componentId,
    btnSize,
    btnLoading,
    btnDisabled,
    clickCount,
    cardVariant,
    cardInteractive,
    aliasValue,
    showInputError,
    bitrate,
    qrText,
    switchChecked,
    sliderVal,
    tabVal,
    progress,
    isWaiting,
    selectedFile,
    checkerboard,
  ]);

  return (
    <div className="space-y-5">
      <Card variant="ceramic" className="space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-default)]">
          <span className="text-[0.75rem] font-bold uppercase tracking-wide text-[var(--text-muted)]">
            Pratinjau Interaktif
          </span>
          <Badge variant="neutral" icon="bx-check-circle">
            Interaktif
          </Badge>
        </div>
        <div>{content.preview}</div>
      </Card>

      <CodeSnippetCard code={content.code} />
    </div>
  );
}

export function ComponentShowcasePage() {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const activeDoc =
    COMPONENT_DOCS.find((item) => item.id === section) ?? COMPONENT_DOCS[0]!;
  const activeIndex = COMPONENT_DOCS.findIndex((item) => item.id === activeDoc.id);
  const prevDoc = activeIndex > 0 ? COMPONENT_DOCS[activeIndex - 1] : null;
  const nextDoc =
    activeIndex >= 0 && activeIndex < COMPONENT_DOCS.length - 1
      ? COMPONENT_DOCS[activeIndex + 1]
      : null;

  useEffect(() => {
    document.title = `${activeDoc.name} | Design System KaryakuTools`;
  }, [activeDoc.name]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return COMPONENT_DOCS;
    return COMPONENT_DOCS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  function handleSelectComponent(id: string) {
    setMobileNavOpen(false);
    void navigate(`/design-system/${id}`);
  }

  function renderSidebarList() {
    if (filteredDocs.length === 0) {
      return (
        <p className="rounded-[12px] border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-4 text-[0.8125rem] text-[var(--text-secondary)] m-0">
          Komponen &quot;{searchQuery}&quot; tidak ditemukan.
        </p>
      );
    }

    return (
      <div className="space-y-5">
        {CATEGORIES.map((cat) => {
          const items = filteredDocs.filter((doc) => doc.category === cat.id);
          if (items.length === 0) return null;

          return (
            <div key={cat.id} className="space-y-1.5">
              <div className="flex items-center justify-between px-2.5 text-[0.75rem] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                <span>{cat.label}</span>
                <span className="font-mono-data">{items.length}</span>
              </div>
              <ul className="list-none p-0 m-0 space-y-1.5">
                {items.map((item) => {
                  const isActive = item.id === activeDoc.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectComponent(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'flex min-h-11 w-full items-center justify-between rounded-[12px] px-3 py-2 text-left text-[0.875rem] transition-all duration-100',
                          isActive
                            ? 'kt-btn kt-btn-primary font-bold'
                            : 'text-[var(--text-primary)] font-semibold hover:bg-[var(--bg-subtle)] border-2 border-transparent',
                        )}
                      >
                        <span className="truncate">{item.name}</span>
                        <span
                          className={cn(
                            'rounded-[8px] px-2 py-0.5 text-[0.75rem] font-mono-data shrink-0',
                            isActive
                              ? 'bg-[#ffffff]/20 text-[#ffffff]'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-default)]',
                          )}
                        >
                          {item.variantCountLabel}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#ds-main" className="skip-link">
        Langsung ke pratinjau komponen
      </a>

      {/* Sticky Top Header ala GoFinance Design System */}
      <header className="sticky top-0 z-30 border-b-2 border-[var(--ink-border)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Buka daftar komponen"
              aria-expanded={mobileNavOpen}
              className="kt-btn kt-btn-outline inline-flex min-h-11 min-w-11 items-center justify-center lg:hidden"
            >
              <i
                className={cn('bx text-[1.25rem]', mobileNavOpen ? 'bx-x' : 'bx-menu')}
                aria-hidden="true"
              />
            </button>

            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-[1rem] sm:text-[1.125rem] font-extrabold tracking-tight text-[var(--text-primary)] no-underline"
              >
                <span
                  aria-hidden="true"
                  style={{ boxShadow: 'var(--shadow-control-sm)' }}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-[9px] border-2 border-[var(--ink-border)] bg-[#2563eb] text-[#ffffff] text-[0.9rem]"
                >
                  K
                </span>
                <span>KaryakuTools</span>
              </Link>
              <Badge variant="browser">SOFT TACTILE UI</Badge>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative w-36 sm:w-64">
              <i
                className="bx bx-search pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[1.1rem] text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari komponen... (Ctrl+K)"
                aria-label="Cari komponen"
                className="kt-field min-h-11 w-full py-2 pr-3 pl-9 text-[0.875rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
            </div>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* 2-Column Playground Layout */}
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[276px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Navigasi komponen">
          <Card
            variant="ceramic"
            padding="sm"
            className="sticky top-24 max-h-[calc(100dvh-7.5rem)] overflow-y-auto"
          >
            {renderSidebarList()}
          </Card>
        </aside>

        {mobileNavOpen && (
          <Card variant="ceramic" padding="sm" className="lg:hidden">
            {renderSidebarList()}
          </Card>
        )}

        <main id="ds-main" tabIndex={-1} className="min-w-0 space-y-6 focus:outline-none">
          {/* Palette Identity Strip */}
          <section
            className="grid gap-3.5 sm:grid-cols-3"
            aria-label="Identitas palet Soft Tactile Matte"
          >
            <div
              style={{ boxShadow: 'var(--shadow-control)' }}
              className="rounded-[var(--radius-card)] border-2 border-[var(--ink-border)] bg-[#2563eb] text-[#ffffff] p-4"
            >
              <p className="text-[0.75rem] font-bold uppercase tracking-wide text-[#ffffff]/90 m-0">
                Aksen Utama
              </p>
              <p className="mt-1 text-[0.9375rem] font-extrabold m-0">Matte Sky Cobalt</p>
              <p className="mt-0.5 font-mono-data text-[0.75rem] text-[#ffffff]/90 m-0">
                #2563EB · Pushable 2D
              </p>
            </div>
            <Card variant="mint" padding="sm">
              <p className="text-[0.75rem] font-bold uppercase tracking-wide text-[var(--status-success)] m-0">
                Privasi Perangkat
              </p>
              <p className="mt-1 text-[0.9375rem] font-extrabold text-[var(--text-primary)] m-0">
                Fresh Spring Mint
              </p>
              <p className="mt-0.5 font-mono-data text-[0.75rem] text-[var(--text-secondary)] m-0">
                #15803D / #E8FBF0
              </p>
            </Card>
            <Card variant="butter" padding="sm">
              <p className="text-[0.75rem] font-bold uppercase tracking-wide text-[var(--status-warning)] m-0">
                Permukaan Matte
              </p>
              <p className="mt-1 text-[0.9375rem] font-extrabold text-[var(--text-primary)] m-0">
                Base UI + Soft Tactile
              </p>
              <p className="mt-0.5 font-mono-data text-[0.75rem] text-[var(--text-secondary)] m-0">
                Non-Glossy · 2px Ink
              </p>
            </Card>
          </section>

          {/* Header Komponen Aktif */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="m-0">{activeDoc.name}</h1>
              <Badge variant="server">{activeDoc.categoryLabel}</Badge>
            </div>
            <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0">
              {activeDoc.summary}
            </p>
          </div>

          {/* Interactive Preview + Dynamic Copy Code */}
          <ComponentPlayground componentId={activeDoc.id} />

          {/* Navigasi Sebelumnya / Lanjut */}
          <nav
            aria-label="Navigasi urutan komponen"
            className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-[var(--border-default)]"
          >
            <div>
              {prevDoc && (
                <Link to={`/design-system/${prevDoc.id}`} className="no-underline">
                  <Button variant="outline" size="sm" leftIcon="bx-left-arrow-alt">
                    Sebelumnya: {prevDoc.name}
                  </Button>
                </Link>
              )}
            </div>
            <div>
              {nextDoc && (
                <Link to={`/design-system/${nextDoc.id}`} className="no-underline">
                  <Button variant="primary" size="sm" rightIcon="bx-right-arrow-alt">
                    Lanjut: {nextDoc.name}
                  </Button>
                </Link>
              )}
            </div>
          </nav>
        </main>
      </div>
    </div>
  );
}
