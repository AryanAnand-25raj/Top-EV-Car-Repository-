import React, { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { detectWebGLSupport } from '../lib/assets.js';
import { ErrorBoundary } from '../components/shell/ErrorBoundary.js';
import { NonWebGLFallback } from '../components/shell/NonWebGLFallback.js';

export type QualityTier = 'high' | 'mobile';

export interface CanvasRootProps {
  paused?: boolean;
  children: React.ReactNode;
  className?: string;
  qualityTier?: QualityTier;
  cameraPosition?: [number, number, number];
  cameraFov?: number;
  fallback?: React.ReactNode;
}

export function detectQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'high';
  const narrow = window.innerWidth < 820;
  const lowCores = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 4;
  return narrow || lowCores ? 'mobile' : 'high';
}

export function useResponsiveQualityTier(override?: QualityTier): QualityTier {
  const [tier, setTier] = useState<QualityTier>(() => override ?? detectQualityTier());

  useEffect(() => {
    if (override) {
      setTier(override);
      return;
    }
    const handleResize = () => setTier(detectQualityTier());
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [override]);

  return tier;
}

export function CanvasRoot({
  paused = false,
  children,
  className,
  qualityTier,
  cameraPosition = [4.4, 1.8, 5.8],
  cameraFov = 38,
  fallback,
}: CanvasRootProps) {
  const resolvedTier = useResponsiveQualityTier(qualityTier);
  const [webglReady, setWebglReady] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const [adaptiveMaxDpr, setAdaptiveMaxDpr] = useState<number>(
    resolvedTier === 'high' ? 1.75 : 1.25
  );
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
  }, []);

  useEffect(() => {
    setAdaptiveMaxDpr(resolvedTier === 'high' ? 1.75 : 1.25);
  }, [resolvedTier]);

  useEffect(() => {
    if (!canvasEl) return;
    const handleLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', handleLost, false);
    canvasEl.addEventListener('webglcontextrestored', handleRestored, false);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleLost, false);
      canvasEl.removeEventListener('webglcontextrestored', handleRestored, false);
    };
  }, [canvasEl]);

  if (!webglReady || contextLost) {
    return (
      <>
        {fallback ?? (
          <NonWebGLFallback
            reason={
              contextLost
                ? 'WebGL context was interrupted — switched to 2D Editorial Stage.'
                : 'WebGL is unavailable in this browser — showing 2D Editorial Stage.'
            }
          />
        )}
      </>
    );
  }

  return (
    <ErrorBoundary fallbackTitle="3D Canvas Fallback">
      <div className={className} style={{ width: '100%', height: '100%', position: 'relative' }}>
        <Canvas
          frameloop={paused ? 'never' : 'always'}
          shadows={resolvedTier === 'high'}
          dpr={[1, adaptiveMaxDpr]}
          camera={{ position: cameraPosition, fov: cameraFov, near: 0.1, far: 240 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            setCanvasEl(gl.domElement);
          }}
        >
          <PerformanceMonitor
            onDecline={() => setAdaptiveMaxDpr(1)}
            onIncline={() => setAdaptiveMaxDpr(resolvedTier === 'high' ? 1.75 : 1.25)}
          />
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
