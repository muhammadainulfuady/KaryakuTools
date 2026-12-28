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
      style={{ boxShadow: 'var(--shadow-clay-card)' }}
      className={cn(
        'relative w-full aspect-[16/10] overflow-hidden rounded-[var(--radius-card)] border-[1.5px] border-[var(--clay-border-light)] select-none touch-none',
        checkerboard ? 'bg-checkerboard' : 'bg-[var(--bg-subtle)]',
        className,
      )}
    >
      <img
        src={afterSrc}
        alt={afterAlt}
        width={800}
        height={500}
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover"
      />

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

      <span className="pointer-events-none absolute top-3 left-3 px-3 py-1 rounded-[var(--radius-full)] bg-[#271d17]/85 text-[#ffffff] text-[0.75rem] font-semibold">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 px-3 py-1 rounded-[var(--radius-full)] bg-[#1f6b3b]/90 text-[#ffffff] text-[0.75rem] font-semibold">
        {afterLabel}
      </span>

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
          className="absolute top-0 bottom-0 w-0.5 bg-[#ffffff]"
        />
        <span
          aria-hidden="true"
          style={{
            background: 'var(--clay-btn-primary)',
            boxShadow: 'var(--shadow-clay-btn-primary)',
          }}
          className="relative inline-flex items-center justify-center w-10 h-10 rounded-[var(--radius-full)] text-[#ffffff] border-2 border-[#ffffff]"
        >
          <i className="bx bx-move-horizontal text-[1.2rem]" />
        </span>
      </div>
    </div>
  );
}
