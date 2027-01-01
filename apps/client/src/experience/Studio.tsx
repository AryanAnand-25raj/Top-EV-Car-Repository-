import { useRef, type MutableRefObject, type ReactNode } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Group, MathUtils, PerspectiveCamera } from 'three';
import type {VehicleDTO} from '@top-ev/shared';
import { CanvasRoot, useResponsiveQualityTier } from './CanvasRoot.js';
import { EnvironmentRig } from './EnvironmentRig.js';
import { PostEffects } from './PostEffects.js';
import { ProceduralEV } from './models/ProceduralEV.js';
import { vehicleShape } from './models/coachwork.js';

export interface StudioProps {
  vehicle:VehicleDTO;
  motion:MutableRefObject<{turn:number;scroll:number}>;
  reduced:boolean;
  paused:boolean;
  fallback:ReactNode;
}

function Exhibit({vehicle,motion,reduced}:Pick<StudioProps,'vehicle'|'motion'|'reduced'>){
  const car=useRef<Group>(null);
  const loops=useRef<Group>(null);
  const track=useRef<Group>(null);
  const age=useRef(0);
  const spec=vehicleShape(vehicle.slug,vehicle.bodyStyle);
  useFrame(({camera,pointer},delta)=>{
    if(!(camera instanceof PerspectiveCamera))return;
    const dt=Math.min(.05,delta);
    if(!reduced)age.current+=dt;
    const t=age.current;
    const s=reduced?0:motion.current.scroll;
    const a=camera.aspect;
    const fov=MathUtils.radToDeg(2*Math.atan(Math.max(1.76,3.62/a)/9));
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    const h=1.36+s*2.85+(reduced?0:pointer.y*.15);
    camera.position.y=MathUtils.damp(camera.position.y,h,4,dt);
    camera.position.z=9-s*.8;
    camera.lookAt(0,.70,0);
    const swing=reduced?0:Math.sin(.43*t)*.21+pointer.x*.21+s*1.65;
    const initial=reduced?0:Math.pow(Math.max(0,1-t/1.42),4);
    car.current!.rotation.y=MathUtils.damp(car.current!.rotation.y,1.04+swing+motion.current.turn-initial*.78,6,dt);
    car.current!.position.x=-4*initial;
    loops.current!.rotation.z=.12+Math.sin(t*.24)*.16+s*.36;
    track.current!.rotation.y=t*.38+s*2;
  });
  return <>
    <group ref={loops} position={[0,1.2,-3.9]}>
      {[-1,1].map(side=>
        <group key={side} position={[side*4.05,.4,-.2]} rotation={[.26,side*.37,side*.64]}>
          {Array.from({length:7},(_,i)=><mesh key={i} position={[0,0,-i*.21]} scale={[1,1.6,1]}>
            <torusGeometry args={[2.35+.105*i,i===0?.30:.058,24,124]}/>
            <meshPhysicalMaterial color={i===0?'#2520ed':i===6?'#9798ce':'#202339'} metalness={.65} roughness={.24} clearcoat={.65}/>
          </mesh>)}
          <mesh scale={[1,1.6,1]} position={[0,0,.21]}>
            <torusGeometry args={[2.12,.018,10,124]}/>
            <meshStandardMaterial emissive="#594dff" emissiveIntensity={3.8}/>
          </mesh>
        </group>
      )}
    </group>
    <group ref={track} position={[0,.011,0]}>
      {Array.from({length:6},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[2.97,2.98+i%2*.018,68,1,i*Math.PI/3,.74]}/>
        <meshBasicMaterial color={i%2?'#e5edff':'#544bff'} toneMapped={false}/>
      </mesh>)}
    </group>
    <group ref={car} rotation={[0,reduced?1.04:.26,0]} scale={4.85/spec.length} position={[0,.016,0]}>
      <ProceduralEV slug={vehicle.slug} bodyStyle={vehicle.bodyStyle} paintColor="#d8d9e4" accentColor="#4e44ff" wheelTravel={0} animateMotion={false}/>
    </group>
  </>
}

export default function Studio({vehicle, motion, reduced, paused, fallback}:StudioProps){
  const tier=useResponsiveQualityTier();
  return <CanvasRoot qualityTier={tier} cameraPosition={[0,1.36,9]} paused={paused} fallback={fallback}>
    <color attach="background" args={['#090a15']}/>
    <fog attach="fog" args={['#101125',12,25]}/>
    <EnvironmentRig accentColor="#483aff" intensity={.86}/>
    <pointLight position={[-3,2,-2]} intensity={46} color="#4044ff"/>
    <pointLight position={[3,2,-2]} intensity={36} color="#747bff"/>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
      <planeGeometry args={[58,58]}/>
      {tier==='high'?<MeshReflectorMaterial resolution={512} mirror={.68} blur={[140,44]} mixBlur={1} mixStrength={1.8} roughness={.42} metalness={.45} color="#393a55"/>:<meshStandardMaterial color="#292a46" metalness={.47} roughness={.45}/>}
    </mesh>
    <Exhibit key={vehicle.slug} vehicle={vehicle} motion={motion} reduced={reduced}/>
    <PostEffects qualityTier={tier} reducedMotion={reduced} samples={2}/>
  </CanvasRoot>
}
