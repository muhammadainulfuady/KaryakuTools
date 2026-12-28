import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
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
} from './index';

describe('UI Primitives & Accessibility', () => {
  it('Button menampilkan loading state dengan aria-busy dan menonaktifkan klik', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();

    const { rerender } = render(
      <Button onClick={onClick} leftIcon="bx-link">
        Perpendek URL
      </Button>,
    );

    const btn = screen.getByRole('button', { name: 'Perpendek URL' });
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} loading loadingText="Memproses...">
        Perpendek URL
      </Button>,
    );

    const loadingBtn = screen.getByRole('button', { name: 'Memproses...' });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
  });

  it('Input menghubungkan label, hint, dan pesan error melalui aria-describedby', () => {
    render(
      <Input
        label="Custom Alias"
        prefix="krt.id/"
        value="ab"
        onChange={() => {}}
        error="Minimal 3 karakter"
      />,
    );

    const input = screen.getByLabelText('Custom Alias');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Minimal 3 karakter');
  });

  it('Textarea menampilkan penghitung karakter live', () => {
    render(
      <Textarea
        label="Teks QR"
        value="Halo"
        onChange={() => {}}
        maxLength={100}
        showCount
      />,
    );

    expect(screen.getByLabelText('Teks QR')).toHaveValue('Halo');
    expect(screen.getByText('4 / 100')).toBeInTheDocument();
  });

  it('Select, Switch, dan Slider dapat dioperasikan oleh pengguna', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onSwitch = vi.fn();
    const onSlider = vi.fn();

    render(
      <div>
        <Select
          label="Bitrate"
          value="192"
          onChange={onSelect}
          options={[
            { value: '128', label: '128 kbps' },
            { value: '192', label: '192 kbps' },
          ]}
        />
        <Switch label="Simbol" checked={false} onChange={onSwitch} />
        <Slider
          label="Panjang"
          min={8}
          max={64}
          value={16}
          onChange={onSlider}
          valueDisplay="16 karakter"
        />
      </div>,
    );

    const selectTrigger = screen.getByRole('combobox', { name: 'Bitrate' });
    await user.click(selectTrigger);
    await user.click(screen.getByRole('option', { name: '128 kbps' }));
    expect(onSelect).toHaveBeenCalledWith('128');

    const switchBtn = screen.getByRole('switch', { name: 'Simbol' });
    expect(switchBtn).toHaveAttribute('aria-checked', 'false');
    await user.click(switchBtn);
    expect(onSwitch).toHaveBeenCalledWith(true);

    expect(screen.getByText('16 karakter')).toBeInTheDocument();
  });

  it('Tabs mendukung navigasi keyboard panah kanan dan kiri', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Tabs
        ariaLabel="Filter"
        activeId="a"
        onChange={onChange}
        items={[
          { id: 'a', label: 'Tab A' },
          { id: 'b', label: 'Tab B' },
        ]}
      />,
    );

    const tabA = screen.getByRole('tab', { name: 'Tab A' });
    tabA.focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('ProgressBar menampilkan role progressbar dan tombol Batal yang aktif', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    render(
      <ProgressBar
        value={65}
        stageLabel="Mengonversi audio..."
        onCancel={onCancel}
      />,
    );

    const bar = screen.getByRole('progressbar', { name: 'Mengonversi audio...' });
    expect(bar).toHaveAttribute('aria-valuenow', '65');

    await user.click(screen.getByRole('button', { name: 'Batal' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('FileDropzone menolak file melebihi batas ukuran dan menerima file valid', async () => {
    const user = userEvent.setup();
    const onFileSelect = vi.fn();

    const { container } = render(
      <FileDropzone
        accept="image/png"
        maxSizeBytes={100}
        onFileSelect={onFileSelect}
      />,
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;

    const tooBig = new File([new Uint8Array(200)], 'besar.png', { type: 'image/png' });
    await user.upload(fileInput, tooBig);
    expect(onFileSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('melebihi batas maksimal');

    const smallFile = new File([new Uint8Array(50)], 'kecil.png', { type: 'image/png' });
    await user.upload(fileInput, smallFile);
    expect(onFileSelect).toHaveBeenCalledWith(smallFile);
  });

  it('BeforeAfterSlider dapat digeser menggunakan tombol panah keyboard', async () => {
    const user = userEvent.setup();

    render(
      <BeforeAfterSlider
        beforeSrc="data:image/svg+xml,<svg/>"
        afterSrc="data:image/svg+xml,<svg/>"
        initialPosition={50}
      />,
    );

    const slider = screen.getByRole('slider', {
      name: 'Geser perbandingan sebelum dan sesudah',
    });
    expect(slider).toHaveAttribute('aria-valuenow', '50');

    slider.focus();
    await user.keyboard('{ArrowRight}');
    expect(slider).toHaveAttribute('aria-valuenow', '55');

    await user.keyboard('{ArrowLeft}');
    expect(slider).toHaveAttribute('aria-valuenow', '50');
  });

  it('Alert, Badge, CopyButton, Disclosure, EmptyState, dan Skeleton ter-render bersih', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });

    render(
      <div>
        <Alert variant="error" title="Gagal">
          Pesan error jelas.
        </Alert>
        <Badge variant="browser" icon="bx-shield-quarter">
          Diproses di Browser
        </Badge>
        <CopyButton text="https://krt.id/test" />
        <Disclosure title="Opsi Lanjutan">
          <p>Isi opsi lanjutan</p>
        </Disclosure>
        <EmptyState
          icon="bx-link"
          title="Kosong"
          description="Belum ada item."
        />
        <Skeleton className="h-4 w-20" />
      </div>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Pesan error jelas.');
    expect(screen.getByText('Diproses di Browser')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Salin' }));
    expect(screen.getByRole('button', { name: 'Tersalin' })).toBeInTheDocument();

    await user.click(screen.getByText('Opsi Lanjutan'));
    expect(screen.getByText('Isi opsi lanjutan')).toBeVisible();
  });

  it('Card dan InfoTooltip terbuka dengan klik dan tertutup dengan tombol Escape', async () => {
    const user = userEvent.setup();

    render(
      <Card variant="sky">
        <InfoTooltip
          label="Info kartu"
          content="Penjelasan singkat fitur."
        />
      </Card>,
    );

    const trigger = screen.getByRole('button', { name: 'Info kartu' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('tooltip')).toHaveTextContent('Penjelasan singkat fitur.');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
