import { Environment, Lightformer } from '@react-three/drei';

export interface EnvironmentRigProps {
  accentColor?: string;
  intensity?: number;
}

/**
 * Self-contained procedural studio/tunnel IBL using drei Lightformers.
 * Avoids external HDRI network dependencies so reflections render identically
 * offline, in CI, and in production.
 */
export function EnvironmentRig({
  accentColor = '#38bdf8',
  intensity = 0.85,
}: EnvironmentRigProps) {
  return (
    <>
      <ambientLight intensity={0.28} color="#c7d8f0" />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.35}
        color="#f1f5f9"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-6, 4, -5]} intensity={0.75} color={accentColor} />

      <Environment resolution={256} frames={1} environmentIntensity={intensity}>
        {/* Overhead tunnel linear strip */}
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#f8fafc"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[2.2, 24, 1]}
        />
        {/* Cool cyan side key */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color={accentColor}
          position={[8, 2.5, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[14, 2.4, 1]}
        />
        {/* Warm opposite rim */}
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#cbd5e1"
          position={[-8, 2.5, -2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[14, 2.2, 1]}
        />
        {/* Subtle floor bounce */}
        <Lightformer
          form="ring"
          intensity={0.7}
          color="#1e293b"
          position={[0, -3, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[16, 16, 1]}
        />
      </Environment>
    </>
  );
}
