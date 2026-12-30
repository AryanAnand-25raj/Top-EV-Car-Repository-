import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import type { QualityTier } from './CanvasRoot.js';

export interface PostEffectsProps {
  qualityTier: QualityTier;
  reducedMotion?: boolean;
}

/**
 * Selective post-processing pipeline: triggers mipmap Bloom strictly on
 * HDR emissive surfaces (emissiveIntensity > 1.08) with subtle film vignette.
 * Disabled automatically on the mobile tier to protect frame pacing.
 */
export function PostEffects({ qualityTier, reducedMotion = false }: PostEffectsProps) {
  if (qualityTier === 'mobile') {
    return null;
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={1.08}
        luminanceSmoothing={0.22}
        intensity={reducedMotion ? 0.45 : 0.72}
      />
      <Vignette eskil={false} offset={0.24} darkness={0.55} />
    </EffectComposer>
  );
}
