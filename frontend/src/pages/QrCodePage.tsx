import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ToolPageShell } from '../components/tools/ToolPageShell';
import {
  Alert,
  Button,
  Card,
  Disclosure,
  Select,
  Slider,
  Switch,
  Textarea,
} from '../components/ui';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import {
  calculateContrastRatio,
  createQrInstance,
  type QrDotStyle,
  type QrErrorCorrection,
} from '../engines/qrCode';
import { useLanguage } from '../i18n';

const QR_TOOL = TOOLS_CATALOG.find((item) => item.id === 'qr-code')!;

interface QrPreset {
  id: string;
  labelId: string;
  labelEn: string;
  fg: string;
  bg: string;
}

const COLOR_PRESETS: readonly QrPreset[] = [
  { id: 'classic', labelId: 'Klasik', labelEn: 'Classic', fg: '#0f172a', bg: '#ffffff' },
  { id: 'cobalt', labelId: 'Biru Kobalt', labelEn: 'Cobalt Blue', fg: '#1d4ed8', bg: '#ffffff' },
  { id: 'emerald', labelId: 'Hijau Daun', labelEn: 'Emerald', fg: '#15803d', bg: '#f0fdf4' },
  { id: 'plum', labelId: 'Ungu Tua', labelEn: 'Deep Plum', fg: '#5b21b6', bg: '#f5f3ff' },
];

type QrStylingInstance = Awaited<ReturnType<typeof createQrInstance>>;

export function QrCodePage() {
  const { language } = useLanguage();
  const isId = language === 'id';
  const [searchParams] = useSearchParams();

  const initialText = (searchParams.get('text') ?? '').slice(0, 1200);
  const [text, setText] = useState(initialText);
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [dotStyle, setDotStyle] = useState<QrDotStyle>('rounded');
  const [margin, setMargin] = useState(12);
  const [errorCorrection, setErrorCorrection] = useState<QrErrorCorrection>('M');
  const [includeBrandLogo, setIncludeBrandLogo] = useState(true);
  const [exporting, setExporting] = useState<'png' | 'svg' | null>(null);

  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const qrInstanceRef = useRef<QrStylingInstance | null>(null);

  const contrastRatio = useMemo(
    () => calculateContrastRatio(fgColor, bgColor),
    [fgColor, bgColor],
  );
  const hasLowContrast = contrastRatio < 3.0;
  const effectiveData = text.trim() || 'https://karyakutools.com';

  useEffect(() => {
    let cancelled = false;

    async function renderQr() {
      const container = previewContainerRef.current;
      if (!container) return;

      const instance = await createQrInstance({
        data: effectiveData,
        size: 260,
        fgColor,
        bgColor,
        dotStyle,
        margin,
        errorCorrectionLevel: errorCorrection,
        includeBrandLogo,
      });

      if (cancelled) return;
      qrInstanceRef.current = instance;
      container.replaceChildren();
      instance.append(container);
    }

    void renderQr();

    return () => {
      cancelled = true;
    };
  }, [effectiveData, fgColor, bgColor, dotStyle, margin, errorCorrection, includeBrandLogo]);

  async function handleDownload(extension: 'png' | 'svg') {
    setExporting(extension);
    try {
      const hiRes = await createQrInstance({
        data: effectiveData,
        size: 1024,
        fgColor,
        bgColor,
        dotStyle,
        margin: margin * 2,
        errorCorrectionLevel: errorCorrection,
        includeBrandLogo,
      });
      await hiRes.download({
        name: 'karyakutools-qr',
        extension,
      });
    } finally {
      setExporting(null);
    }
  }

  return (
    <ToolPageShell tool={QR_TOOL}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Controls */}
        <Card
          padding="md"
          style={{ backgroundColor: QR_TOOL.theme.cardBg }}
          className="lg:col-span-7 space-y-4"
        >
          <Textarea
            label={isId ? 'Teks atau tautan untuk QR Code' : 'Text or URL for QR Code'}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              isId
                ? 'Tempel tautan website, kontak, atau ketik teks apa saja...'
                : 'Paste a website link, contact info, or type any text...'
            }
            maxLength={1200}
            showCount
            rows={4}
          />

          {/* Presets */}
          <div className="space-y-2">
            <span className="text-[0.875rem] font-bold text-[var(--text-primary)] block">
              {isId ? 'Pilihan warna cepat' : 'Quick color presets'}
            </span>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setFgColor(preset.fg);
                    setBgColor(preset.bg);
                  }}
                  className="kt-btn kt-btn-outline inline-flex items-center gap-2 min-h-10 px-3 text-[0.8125rem] font-bold"
                >
                  <span
                    aria-hidden="true"
                    className="w-4 h-4 rounded-full border border-[var(--ink-border)]"
                    style={{ backgroundColor: preset.fg }}
                  />
                  <span>{isId ? preset.labelId : preset.labelEn}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Color Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="flex items-center justify-between gap-3 p-3 rounded-[12px] border-2 border-[var(--ink-border)] bg-[var(--bg-surface)]">
              <span className="text-[0.875rem] font-bold text-[var(--text-primary)]">
                {isId ? 'Warna titik QR' : 'QR dot color'}
              </span>
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                aria-label={isId ? 'Pilih warna titik QR' : 'Choose QR dot color'}
                className="w-10 h-9 rounded-[8px] border-2 border-[var(--ink-border)] bg-transparent p-0.5 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-[12px] border-2 border-[var(--ink-border)] bg-[var(--bg-surface)]">
              <span className="text-[0.875rem] font-bold text-[var(--text-primary)]">
                {isId ? 'Warna latar belakang' : 'Background color'}
              </span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                aria-label={isId ? 'Pilih warna latar QR' : 'Choose QR background color'}
                className="w-10 h-9 rounded-[8px] border-2 border-[var(--ink-border)] bg-transparent p-0.5 cursor-pointer"
              />
            </label>
          </div>

          {hasLowContrast && (
            <Alert
              variant="warning"
              title={isId ? 'Warna terlalu tipis untuk dipindai' : 'Low color contrast'}
            >
              {isId
                ? 'Perbedaan warna titik dan latar terlalu dekat sehingga kamera HP mungkin sulit memindai QR ini. Gunakan warna titik lebih gelap dan latar lebih terang.'
                : 'The dot and background colors are too similar for phone cameras to scan reliably. Pick a darker dot color and a lighter background.'}
            </Alert>
          )}

          <Switch
            label={isId ? 'Logo KaryakuTools di tengah QR' : 'KaryakuTools logo in QR center'}
            description={
              isId
                ? 'Menampilkan emblem KaryakuTools di tengah QR dengan ketahanan pindai tinggi.'
                : 'Places the KaryakuTools emblem in the center with automatic high scan resilience.'
            }
            checked={includeBrandLogo}
            onChange={setIncludeBrandLogo}
          />

          <Disclosure title={isId ? 'Opsi Lanjutan' : 'Advanced Options'}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Select
                  label={isId ? 'Gaya titik QR' : 'Dot style'}
                  value={dotStyle}
                  onChange={(val) => setDotStyle(val as QrDotStyle)}
                  options={[
                    { value: 'rounded', label: isId ? 'Membulat Halus' : 'Rounded' },
                    { value: 'square', label: isId ? 'Kotak Klasik' : 'Classic Square' },
                    { value: 'dots', label: isId ? 'Titik Lingkaran' : 'Dots' },
                  ]}
                />

                <Select
                  label={isId ? 'Ketahanan pindai' : 'Scan resilience'}
                  value={errorCorrection}
                  onChange={(val) => setErrorCorrection(val as QrErrorCorrection)}
                  options={[
                    { value: 'L', label: isId ? 'Ringan (L)' : 'Light (L)' },
                    { value: 'M', label: isId ? 'Standar (M)' : 'Standard (M)' },
                    { value: 'Q', label: isId ? 'Tinggi (Q)' : 'High (Q)' },
                    { value: 'H', label: isId ? 'Maksimal (H)' : 'Maximum (H)' },
                  ]}
                />
              </div>

              <Slider
                label={isId ? 'Jarak tepi (margin)' : 'Quiet margin'}
                value={margin}
                min={0}
                max={32}
                step={2}
                valueDisplay={`${margin} px`}
                onChange={setMargin}
              />
            </div>
          </Disclosure>
        </Card>

        {/* Right: Live Preview + Export */}
        <Card variant="ceramic" padding="md" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="m-0">{isId ? 'Pratinjau Langsung' : 'Live Preview'}</h2>
          </div>

          <div
            className="rounded-[14px] border-2 border-[var(--ink-border)] p-5 flex items-center justify-center min-h-[296px]"
            style={{ backgroundColor: bgColor }}
          >
            <div
              ref={previewContainerRef}
              aria-label={isId ? 'Pratinjau gambar QR Code' : 'QR Code image preview'}
              className="w-[260px] h-[260px] flex items-center justify-center [&>svg]:max-w-full [&>svg]:h-auto"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              variant="success"
              size="sm"
              leftIcon="bx-download"
              loading={exporting === 'png'}
              loadingText={isId ? 'Menyiapkan PNG...' : 'Preparing PNG...'}
              onClick={() => void handleDownload('png')}
              className="w-full sm:flex-1"
            >
              {isId ? 'Unduh PNG' : 'Download PNG'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              leftIcon="bx-code-alt"
              loading={exporting === 'svg'}
              loadingText={isId ? 'Menyiapkan SVG...' : 'Preparing SVG...'}
              onClick={() => void handleDownload('svg')}
              className="w-full sm:flex-1"
            >
              {isId ? 'Unduh SVG' : 'Download SVG'}
            </Button>
          </div>
        </Card>
      </div>
    </ToolPageShell>
  );
}
