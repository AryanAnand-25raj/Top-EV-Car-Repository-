import {
  Bloom,
  BrightnessContrast,
  EffectComposer,
  HueSaturation,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import type { QualityTier } from './CanvasRoot.js';

export interface PostEffectsProps {
  samples?: number;
  qualityTier: QualityTier;
  reducedMotion?: boolean;
}

/**
 * Cinema post-processing stack:
 * - Selective HDR mipmap Bloom (`luminanceThreshold={1.06}`) for quad-matrix
 *   headlights, rear tail blade, and tunnel LED strips
 * - Film color grading (ACES Filmic tone mapping, crisp contrast, controlled saturation)
 * - Subtle optical vignette
 * Disabled on mobile quality tier to preserve smooth frame pacing.
 */
export function PostEffects({ qualityTier, reducedMotion = false, samples=0 }: PostEffectsProps) {
  if (qualityTier === 'mobile') {
    return null;
  }

  return (
    <EffectComposer multisampling={samples}>
      <Bloom
        mipmapBlur
        luminanceThreshold={1.06}
        luminanceSmoothing={0.2}
        intensity={reducedMotion ? 0.32 : 0.5}
        radius={0.62}
      />
      <BrightnessContrast brightness={-0.015} contrast={0.07} />
      <HueSaturation saturation={-0.04} />
      <Vignette eskil={false} offset={0.22} darkness={0.56} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
