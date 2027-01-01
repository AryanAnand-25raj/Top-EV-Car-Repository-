import { useMemo } from 'react';
import * as T from 'three';
import { getProceduralPbrTextures } from '../materials/pbr-textures.js';
import { vehicleShape, coachwork } from './coachwork.js';
import { buildCoachwork, buildWheel } from './body-builder.js';

interface Props {
  slug: string;
  bodyStyle: string;
  paintColor: string;
  accentColor: string;
  wheelTravel: number;
  animateMotion: boolean;
}

export function ProceduralEV({
  slug,
  bodyStyle,
  paintColor,
  accentColor,
  wheelTravel,
  animateMotion,
}: Props) {
  const spec = vehicleShape(slug, bodyStyle);
  const { radius, spokes, width, base } = spec;
  const body = useMemo(() => buildCoachwork(spec), [spec]);
  const wheel = useMemo(() => buildWheel(radius, spokes), [radius, spokes]);
  const finishes = useMemo(() => {
    const tex = getProceduralPbrTextures();
    const metal = (color: string, metalness: number, roughness: number) =>
      new T.MeshStandardMaterial({
        color,
        metalness,
        roughness,
        side: T.DoubleSide,
      });
    return {
      paint: new T.MeshPhysicalMaterial({
        color: coachwork[slug]?.paint ?? paintColor,
        metalness: 0.58,
        roughness: 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.13,
        side: T.DoubleSide,
      }),
      glass: metal('#0a141f', 0.38, 0.135),
      trim: metal('#14171b', 0.47, 0.31),
      rubber: metal('#131417', 0.04, 0.81),
      chrome: metal('#d3d4d2', 0.83, 0.23),
      carbon: new T.MeshStandardMaterial({
        map: tex.carbonMap,
        bumpMap: tex.carbonBump,
        bumpScale: 0.005,
        roughness: 0.39,
        metalness: 0.39,
      }),
      rotor: new T.MeshStandardMaterial({ map: tex.brakeDiscMap, roughness: 0.38, metalness: 0.62 }),
      led: new T.MeshStandardMaterial({
        color: '#ebf9ff',
        emissive: '#d3efff',
        emissiveIntensity: 2.1,
        toneMapped: false,
      }),
      red: new T.MeshStandardMaterial({
        color: '#fc1024',
        emissive: '#ff0013',
        emissiveIntensity: 2.7,
        toneMapped: false,
      }),
    };
  }, [slug, paintColor]);
  const meshes = (parts: typeof body) =>
    parts.map(({ geometry, material }) => (
      <mesh
        key={material}
        geometry={geometry}
        material={finishes[material]}
        castShadow={material === 'paint'}
      />
    ));
  return (
    <group name={slug}>
      <mesh position={[0, 0.009, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[width * 1.32, spec.length * 1.18]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader="varying vec2 v; void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader="varying vec2 v; void main(){vec2 q=v*v;gl_FragColor=vec4(0.,0.,0.,.8*(1.-smoothstep(.12,.95,dot(q,q))));}"
        />
      </mesh>
      {meshes(body)}
      {[-1, 1].flatMap((side, i) =>
        [-1, 1].map((end, j) => (
          <group key={i * 2 + j} position={[side * (width / 2 - 0.132), radius, (end * base) / 2]}>
            <mesh position={[side * 0.145, 0, -end * radius * 0.42]}>
              <boxGeometry args={[0.018, 0.135, 0.074]} />
              <meshStandardMaterial color={accentColor} roughness={0.38} metalness={0.38} />
            </mesh>
            <group rotation={[animateMotion ? wheelTravel / radius : 0, 0, 0]} scale={[side, 1, 1]}>
              {meshes(wheel)}
            </group>
          </group>
        ))
      )}
    </group>
  );
}
