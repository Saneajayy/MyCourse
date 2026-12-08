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
}: HalftoneImageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const renderHalftone = (sourceImg: HTMLImageElement) => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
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

      setIsRendered(true);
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
    };
  }, [src, optimizedSrc, canvasWidth, canvasHeight, halftoneStep, cropYBias]);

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
