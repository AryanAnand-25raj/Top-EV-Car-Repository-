import { Environment, Lightformer } from '@react-three/drei';

export interface EnvironmentRigProps {
  accentColor?: string;
  intensity?: number;
}

/**
 * Self-contained automotive studio & flooded-tunnel IBL lighting rig using
 * wide overhead softboxes, cool/warm horizon specular strips, and dedicated
 * hero key/fill lights so curved metallic EV bodywork gleams cleanly offline.
 */
export function EnvironmentRig({
  accentColor = '#38bdf8',
  intensity = 1.04,
}: EnvironmentRigProps) {
  return (
    <>
      <ambientLight intensity={0.42} color="#dce7f7" />
      <hemisphereLight args={['#e2ecff', '#162033', 0.65]} />
      <directionalLight
        position={[6, 10, -7]}
        intensity={1.65}
        color="#f8fafc"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-7, 5, 6]} intensity={1.15} color="#cbd5e1" />
      <pointLight position={[3.2, 2.2, -3.5]} intensity={6.5} distance={14} color="#ffffff" />
      <pointLight position={[-3.5, 1.8, 3.2]} intensity={4.5} distance={14} color={accentColor} />

      <Environment resolution={256} frames={1} environmentIntensity={intensity}>
        {/* Wide overhead softbox creating crisp metallic hood & roofline speculars */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#ffffff"
          position={[0, 6.2, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[4.5, 26, 1]}
        />
        {/* Front 3/4 sculptural key strip */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#eef6ff"
          position={[6.5, 3.2, -6.5]}
          rotation={[0, -Math.PI * 0.72, 0]}
          scale={[10, 2.8, 1]}
        />
        {/* Side accent color reflection strip */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color={accentColor}
          position={[8, 2.4, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[16, 2.2, 1]}
        />
        {/* Opposite brushed-steel silver rim */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#e2e8f0"
          position={[-8, 2.6, -2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[16, 2.2, 1]}
        />
        {/* Subtle floor bounce */}
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#334155"
          position={[0, -3, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[18, 18, 1]}
        />
      </Environment>
    </>
  );
}
