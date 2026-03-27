"use client";

import { useGLTF } from "@react-three/drei";
import { useEffect } from "react";
import * as THREE from "three";

export default function InteractiveFactoryModel({
  onSelect,
}: {
  onSelect: (name: string, position: THREE.Vector3) => void;
}) {
  const { scene } = useGLTF("/models/p2.glb");

  useEffect(() => {
    scene.traverse((child: any) => {
      if (child.isMesh) {
        child.cursor = "pointer";

        child.onClick = (e: any) => {
          e.stopPropagation();

          const worldPos = new THREE.Vector3();
          child.getWorldPosition(worldPos);

          onSelect(child.name, worldPos);
        };
      }
    });
  }, [scene]);

  return <primitive object={scene} />;
}