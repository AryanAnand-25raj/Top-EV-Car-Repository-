import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { detectWebGLSupport } from '../lib/assets.js';
import { ErrorBoundary } from '../components/shell/ErrorBoundary.js';
import { NonWebGLFallback } from '../components/shell/NonWebGLFallback.js';

export type QualityTier = 'high' | 'mobile';

export interface CanvasRootProps {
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

export function CanvasRoot({
  children,
  className,
  qualityTier,
  cameraPosition = [4.4, 1.8, 5.8],
  cameraFov = 38,
  fallback,
}: CanvasRootProps) {
  const [webglReady, setWebglReady] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const resolvedTier = useMemo(() => qualityTier ?? detectQualityTier(), [qualityTier]);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
  }, []);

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
          shadows={resolvedTier === 'high'}
          dpr={resolvedTier === 'high' ? [1, 1.75] : [1, 1.25]}
          camera={{ position: cameraPosition, fov: cameraFov, near: 0.1, far: 240 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (event: Event) => {
              event.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
            canvas.addEventListener('webglcontextrestored', handleRestored, false);
          }}
        >
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
