'use client';

import React, { useEffect, useRef, useState } from 'react';

interface HalftoneImageProps {
  src?: string;
  optimizedSrc?: string;
  alt?: string;
  className?: string;
  canvasWidth?: number;
  canvasHeight?: number;
  halftoneStep?: number;
  cropYBias?: number;
  gridCols?: number;
  gridRows?: number;
}

function TileGrid({
  cols,
  rows,
  tileImageUrl,
  isRendered,
  visibilityClass,
  gapClass,
}: {
  cols: number;
  rows: number;
  tileImageUrl: string | null;
  isRendered: boolean;
  visibilityClass: string;
  gapClass: string;
}) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rafRef = useRef<number | null>(null);
  const totalTiles = cols * rows;

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const applyRipple = (clientX: number, clientY: number) => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const rect = gridEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const gx = ((clientX - rect.left) / rect.width) * cols;
    const gy = ((clientY - rect.top) / rect.height) * rows;
    const radius = 2.4;

    for (let idx = 0; idx < totalTiles; idx++) {
      const tileEl = tileRefs.current[idx];
      if (!tileEl) continue;

      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const dx = col + 0.5 - gx;
      const dy = row + 0.5 - gy;
      const dist = Math.hypot(dx, dy);

      if (dist < radius) {
        const t = 1 - dist / radius;
        const smooth = t * t * (3 - 2 * t);
        const scale = 1 - 0.16 * smooth;
        const slope = Math.sin(t * Math.PI);
        const nx = dist > 0.001 ? dx / dist : 0;
        const ny = dist > 0.001 ? dy / dist : 0;
        const rotateX = ny * slope * 16;
        const rotateY = -nx * slope * 16;

        tileEl.style.transform = `perspective(520px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        if (!tileEl.dataset.corner) {
          tileEl.style.borderRadius = smooth > 0.2 ? `${(smooth * 3).toFixed(1)}px` : '';
        }
      } else {
        if (tileEl.style.transform) tileEl.style.transform = '';
        if (!tileEl.dataset.corner && tileEl.style.borderRadius) {
          tileEl.style.borderRadius = '';
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const { clientX, clientY } = e;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      applyRipple(clientX, clientY);
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    for (let idx = 0; idx < totalTiles; idx++) {
      const tileEl = tileRefs.current[idx];
      if (!tileEl) continue;
      if (tileEl.style.transform) tileEl.style.transform = '';
      if (!tileEl.dataset.corner && tileEl.style.borderRadius) {
        tileEl.style.borderRadius = '';
      }
    }
  };

  return (
    <div
      ref={gridRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`w-full h-full ${visibilityClass} ${gapClass} bg-white transition-opacity duration-300 ${
        isRendered ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: totalTiles }, (_, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const posX = cols > 1 ? (col / (cols - 1)) * 100 : 0;
        const posY = rows > 1 ? (row / (rows - 1)) * 100 : 0;

        const cornerClass =
          row === 0 && col === 0
            ? 'rounded-tl-lg sm:rounded-tl-[10px]'
            : row === 0 && col === cols - 1
              ? 'rounded-tr-lg sm:rounded-tr-[10px]'
              : row === rows - 1 && col === 0
                ? 'rounded-bl-lg sm:rounded-bl-[10px]'
                : row === rows - 1 && col === cols - 1
                  ? 'rounded-br-lg sm:rounded-br-[10px]'
                  : '';

        return (
          <div
            key={idx}
            ref={(el) => {
              tileRefs.current[idx] = el;
            }}
            data-corner={cornerClass ? 'true' : undefined}
            className={`relative bg-white bg-no-repeat will-change-transform transition-[transform,border-radius] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${cornerClass}`}
            style={
              tileImageUrl
                ? {
                    backgroundImage: `url("${tileImageUrl}")`,
                    backgroundSize: `${cols * 100}% ${rows * 100}%`,
                    backgroundPosition: `${posX}% ${posY}%`,
                  }
                : undefined
            }
          />
        );
      })}
    </div>
  );
}

export function HalftoneImage({
  src = '/login.jpg',
  optimizedSrc = '/_next/image?url=%2Flogin.jpg&w=1200&q=75',
  alt = 'Hydraulic engineer inspecting industrial hydraulic machinery in halftone print style',
  className = 'w-full aspect-[16/10] sm:aspect-[2.05/1] rounded-lg sm:rounded-[10px]',
  canvasWidth = 1440,
  canvasHeight = 702,
  halftoneStep = 5.5,
  cropYBias = 0.2,
  gridCols,
  gridRows,
}: HalftoneImageProps) {
  const isTiled = Boolean(gridCols && gridRows && gridCols > 1 && gridRows > 1);
  const cols = gridCols ?? 1;
  const rows = gridRows ?? 1;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRendered, setIsRendered] = useState(false);
  const [tileImageUrl, setTileImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const renderHalftone = (sourceImg: HTMLImageElement) => {
      if (cancelled) return;
      const targetCanvas = isTiled ? document.createElement('canvas') : canvasRef.current;
      if (!targetCanvas) return;
      if (isTiled) {
        targetCanvas.width = canvasWidth;
        targetCanvas.height = canvasHeight;
      }
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      const offscreen = document.createElement('canvas');
      offscreen.width = canvasWidth;
      offscreen.height = canvasHeight;
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      const srcAspect = sourceImg.naturalWidth / sourceImg.naturalHeight;
      const dstAspect = canvasWidth / canvasHeight;

      let sx = 0;
      let sy = 0;
      let sw = sourceImg.naturalWidth;
      let sh = sourceImg.naturalHeight;

      if (srcAspect < dstAspect) {
        sh = sourceImg.naturalWidth / dstAspect;
        sy = (sourceImg.naturalHeight - sh) * cropYBias;
      } else {
        sw = sourceImg.naturalHeight * dstAspect;
        sx = (sourceImg.naturalWidth - sw) * 0.5;
      }

      offCtx.drawImage(sourceImg, sx, sy, sw, sh, 0, 0, canvasWidth, canvasHeight);
      const pixels = offCtx.getImageData(0, 0, canvasWidth, canvasHeight).data;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      ctx.fillStyle = '#000000';

      const angle = Math.PI / 4; // 45-degree classic print screen angle
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const cx = canvasWidth / 2;
      const cy = canvasHeight / 2;
      const halfDiag = Math.ceil(Math.hypot(canvasWidth, canvasHeight) / 2) + halftoneStep;
      const maxRadius = halftoneStep * 0.62;
      const sampleOffset = Math.max(1, Math.round(halftoneStep * 0.3));

      const sampleLum = (px: number, py: number): number => {
        const clampedX = Math.max(0, Math.min(canvasWidth - 1, Math.round(px)));
        const clampedY = Math.max(0, Math.min(canvasHeight - 1, Math.round(py)));
        const idx = (clampedY * canvasWidth + clampedX) * 4;
        const r = pixels[idx] ?? 255;
        const g = pixels[idx + 1] ?? 255;
        const b = pixels[idx + 2] ?? 255;
        return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      };

      for (let u = -halfDiag; u <= halfDiag; u += halftoneStep) {
        ctx.beginPath();

        for (let v = -halfDiag; v <= halfDiag; v += halftoneStep) {
          const x = cx + u * cos - v * sin;
          const y = cy + u * sin + v * cos;

          if (
            x < -halftoneStep ||
            x > canvasWidth + halftoneStep ||
            y < -halftoneStep ||
            y > canvasHeight + halftoneStep
          ) {
            continue;
          }

          const avgLum =
            (sampleLum(x, y) * 2 +
              sampleLum(x - sampleOffset, y) +
              sampleLum(x + sampleOffset, y) +
              sampleLum(x, y - sampleOffset) +
              sampleLum(x, y + sampleOffset)) /
            6;

          const clampedLum = Math.max(0, Math.min(1, avgLum));
          const curved = Math.pow(clampedLum, 1.04);
          const tone = Math.max(0, Math.min(1, (curved - 0.5) * 1.32 + 0.47));
          const darkness = 1 - tone;
          const radius = maxRadius * Math.sqrt(darkness);

          if (radius > 0.28) {
            ctx.moveTo(x + radius, y);
            ctx.arc(x, y, radius, 0, Math.PI * 2);
          }
        }

        ctx.fill();
      }

      if (isTiled) {
        targetCanvas.toBlob((blob) => {
          if (cancelled) return;
          if (blob) {
            objectUrl = URL.createObjectURL(blob);
            setTileImageUrl(objectUrl);
            setIsRendered(true);
          } else {
            setTileImageUrl(targetCanvas.toDataURL('image/png'));
            setIsRendered(true);
          }
        }, 'image/png');
      } else {
        setIsRendered(true);
      }
    };

    let triedFallback = false;

    img.onload = () => {
      renderHalftone(img);
    };

    img.onerror = () => {
      if (!triedFallback) {
        triedFallback = true;
        img.src = src;
      }
    };

    img.src = optimizedSrc;

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src, optimizedSrc, canvasWidth, canvasHeight, halftoneStep, cropYBias, isTiled]);

  if (isTiled) {
    return (
      <div role="img" aria-label={alt} className={`relative select-none ${className}`}>
        {!isRendered && (
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-lg sm:rounded-[10px] bg-[#141414]/10 animate-pulse"
          />
        )}

        {/* Mobile (< md): original uninterrupted halftone image with object-cover */}
        {tileImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={tileImageUrl}
            alt={alt}
            className={`md:hidden w-full h-full block object-cover rounded-lg sm:rounded-[10px] transition-opacity duration-300 ${
              isRendered ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Desktop (md+): interactive hydraulic pressure ripple grid */}
        <TileGrid
          cols={cols}
          rows={rows}
          tileImageUrl={tileImageUrl}
          isRendered={isRendered}
          visibilityClass="hidden md:grid"
          gapClass="gap-[1.5px] lg:gap-[2px]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F4F4F5] select-none ${className}`}>
      {!isRendered && (
        <div aria-hidden="true" className="absolute inset-0 bg-[#141414]/10 animate-pulse" />
      )}
      <canvas
        ref={canvasRef}
        width={canvasWidth}
        height={canvasHeight}
        role="img"
        aria-label={alt}
        className={`w-full h-full block object-cover transition-opacity duration-300 ${
          isRendered ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
