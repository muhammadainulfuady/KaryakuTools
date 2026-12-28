import {
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { cn } from '../../utils/cn';

export interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  beforeLabel?: string;
  afterLabel?: string;
  checkerboard?: boolean;
  initialPosition?: number;
  className?: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeAlt = 'Gambar sebelum diproses',
  afterAlt = 'Gambar sesudah diproses',
  beforeLabel = 'Sebelum',
  afterLabel = 'Sesudah',
  checkerboard = false,
  initialPosition = 50,
  className,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState(
    Math.min(100, Math.max(0, initialPosition)),
  );
  const [dragging, setDragging] = useState(false);

  function updateFromClientX(clientX: number) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, Math.round(ratio))));
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((prev) => Math.max(0, prev - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((prev) => Math.min(100, prev + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(100);
    }
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        'relative w-full aspect-[16/10] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-default)] select-none touch-none',
        checkerboard ? 'bg-checkerboard' : 'bg-[var(--bg-subtle)]',
        className,
      )}
    >
      {/* Layer Sesudah (penuh di belakang) */}
      <img
        src={afterSrc}
        alt={afterAlt}
        width={800}
        height={500}
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Layer Sebelum (dipotong sesuai posisi slider) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeAlt}
          width={800}
          height={500}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      {/* Label Sebelum / Sesudah */}
      <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[#18181b]/85 text-[#faf9f6] text-[0.75rem] font-medium">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[#18181b]/85 text-[#faf9f6] text-[0.75rem] font-medium">
        {afterLabel}
      </span>

      {/* Garis pemisah dan handle keyboard-accessible */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Geser perbandingan sebelum dan sesudah"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={position}
        aria-valuetext={`${position} persen`}
        onKeyDown={handleKeyDown}
        style={{ left: `${position}%` }}
        className="absolute top-0 bottom-0 -translate-x-1/2 w-11 flex items-center justify-center cursor-ew-resize"
      >
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-0.5 bg-[#ffffff] shadow-[var(--shadow-sm)]"
        />
        <span
          aria-hidden="true"
          className="relative inline-flex items-center justify-center w-9 h-9 rounded-[var(--radius-full)] bg-[var(--bg-surface)] text-[var(--text-primary)] border-2 border-[var(--accent-primary)] shadow-[var(--shadow-md)]"
        >
          <i className="bx bx-move-horizontal text-[1.15rem]" />
        </span>
      </div>
    </div>
  );
}
