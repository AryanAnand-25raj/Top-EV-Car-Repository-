import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface WaterSurfaceProps {
  accentColor?: string;
  animateMotion?: boolean;
  position?: [number, number, number];
  size?: [number, number];
  opacity?: number;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAccent;
  uniform vec3 uDeepColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  float wavePattern(vec2 p, float t) {
    float w1 = sin(p.x * 3.2 + t * 1.15) * cos(p.y * 2.4 - t * 0.9);
    float w2 = sin((p.x * 5.8 - p.y * 4.1) + t * 1.75) * 0.5;
    float w3 = cos((p.x * 9.5 + p.y * 8.2) - t * 2.2) * 0.25;
    return (w1 + w2 + w3) * 0.5 + 0.5;
  }

  void main() {
    vec2 coord = vWorldPos.xz * 0.35;
    float ripple = wavePattern(coord, uTime);
    float shimmer = smoothstep(0.66, 0.98, ripple);

    float centerLine = exp(-abs(vWorldPos.x) * 0.32);
    vec3 color = mix(uDeepColor, uAccent * 0.42, shimmer * 0.55);
    color += uAccent * centerLine * (0.14 + shimmer * 0.24);

    float distFade = 1.0 - smoothstep(34.0, 90.0, distance(cameraPosition, vWorldPos));
    if (vWorldPos.y < -0.1) {
      float swell = wavePattern(coord * 0.25, uTime * 0.4);
      color = mix(vec3(.012,.083,.12), vec3(.03,.26,.33), swell);
      color += vec3(.28,.42,.5) * pow(shimmer, 4.0) * .38;
    }
    gl_FragColor = vec4(color, uOpacity * distFade);
  }
`;

/**
 * Lightweight custom GLSL animated water sheen layer for the flooded tunnel floor
 * and coastal water surfaces. Zero extra render passes, GPU-cheap on mobile.
 */
export function WaterSurface({
  accentColor = '#38bdf8',
  animateMotion = true,
  position = [0, 0.012, 0],
  size = [18, 72],
  opacity = 0.42,
}: WaterSurfaceProps) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color(accentColor) },
      uDeepColor: { value: new THREE.Color('#040812') },
      uOpacity: { value: opacity },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((_state, delta) => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uAccent.value.set(accentColor);
    materialRef.current.uniforms.uOpacity.value = opacity;
    if (animateMotion) {
      materialRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[size[0], size[1], 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
