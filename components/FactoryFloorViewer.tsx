"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import InfoPanel from "./InfoPanel";

type SelectedPart = {
  name: string;
  position: THREE.Vector3;
} | null;

type TruckRecord = {
  object: THREE.Object3D;
  startPosition: THREE.Vector3;
};

const INITIAL_CAMERA_POSITION = new THREE.Vector3(-24, 24, -24);
const INITIAL_TARGET = new THREE.Vector3(0, 0, 0);
const INITIAL_ZOOM = 55;

function Loader() {
  return (
    <Html center>
      <div className="rounded-lg bg-white/90 px-3 py-2 text-sm text-black shadow">
        Loading 3D model...
      </div>
    </Html>
  );
}

function isIgnoredObject(name: string) {
  const n = name.toLowerCase();
  return (
    n.includes("floor") ||
    n.includes("ground") ||
    n.includes("plane") ||
    n.includes("base")
  );
}

function isTruckObjectName(name: string) {
  return name.toLowerCase().includes("truck");
}

function setMeshHoverTint(mesh: THREE.Mesh, enabled: boolean) {
  const materials = Array.isArray(mesh.material)
    ? mesh.material
    : [mesh.material];

  materials.forEach((mat) => {
    const material = mat as THREE.Material & {
      emissive?: THREE.Color;
      emissiveIntensity?: number;
      userData?: Record<string, unknown>;
    };

    if (!material) return;

    if (!material.userData) {
      material.userData = {};
    }

    if (material.emissive) {
      if (!material.userData.__originalEmissive) {
        material.userData.__originalEmissive = material.emissive.clone();
      }

      if (material.userData.__originalEmissiveIntensity === undefined) {
        material.userData.__originalEmissiveIntensity =
          material.emissiveIntensity ?? 0;
      }

      if (enabled) {
        material.emissive.set("#2563eb");
        material.emissiveIntensity = 0.35;
      } else {
        const originalEmissive = material.userData
          .__originalEmissive as THREE.Color | undefined;
        const originalIntensity = material.userData
          .__originalEmissiveIntensity as number | undefined;

        if (originalEmissive) {
          material.emissive.copy(originalEmissive);
        } else {
          material.emissive.set("#000000");
        }

        material.emissiveIntensity = originalIntensity ?? 0;
      }
    }
  });
}

function setObjectOpacity(object: THREE.Object3D, opacity: number) {
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;

    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];

    materials.forEach((mat) => {
      const material = mat as THREE.Material & {
        opacity?: number;
        transparent?: boolean;
      };

      if (!material) return;
      material.transparent = true;
      material.opacity = opacity;
      material.needsUpdate = true;
    });
  });
}

function getTopTruckAncestor(node: THREE.Object3D, sceneRoot: THREE.Object3D) {
  let current = node;
  let best = node;

  while (current.parent && current.parent !== sceneRoot) {
    current = current.parent;
    if (isTruckObjectName(current.name || "")) {
      best = current;
    }
  }

  return best;
}

function CenteredInteractiveModel({
  modelUrl,
  onSelect,
  onDeselect,
  isAnimating,
}: {
  modelUrl: string;
  onSelect: (name: string, position: THREE.Vector3) => void;
  onDeselect: () => void;
  isAnimating: boolean;
}) {
  const { scene } = useGLTF(modelUrl);
  const hoveredMeshRef = useRef<THREE.Mesh | null>(null);

  const truckObjectsRef = useRef<TruckRecord[]>([]);
  const activeTruckIndexRef = useRef(0);
  const waitingRef = useRef(false);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const centeredScene = useMemo(() => {
    const clone = scene.clone(true);
    const truckMap = new Map<string, THREE.Object3D>();

    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      const objectName = child.name?.toLowerCase?.() || "";

      if (mesh.isMesh) {
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((mat) => {
            const cloned = mat.clone();
            cloned.transparent = true;
            return cloned;
          });
        } else if (mesh.material) {
          mesh.material = mesh.material.clone();
          mesh.material.transparent = true;
        }

        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }

      if (isTruckObjectName(objectName)) {
        const truckRoot = getTopTruckAncestor(child, clone);
        truckMap.set(truckRoot.uuid, truckRoot);
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    clone.position.sub(center);

    const trucks = Array.from(truckMap.values());
    truckObjectsRef.current = trucks.map((object) => ({
      object,
      startPosition: object.position.clone(),
    }));

    truckObjectsRef.current.forEach(({ object }) => {
      object.visible = true;
      setObjectOpacity(object, 1);
    });

    return clone;
  }, [scene]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "default";
      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const trucks = truckObjectsRef.current;

    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }

    activeTruckIndexRef.current = 0;
    waitingRef.current = false;

    if (!trucks.length) return;

    if (!isAnimating) {
      trucks.forEach(({ object, startPosition }) => {
        object.position.copy(startPosition);
        object.visible = true;
        setObjectOpacity(object, 1);
      });
      return;
    }

    trucks.forEach(({ object, startPosition }, index) => {
      object.position.copy(startPosition);
      object.visible = index === 0;
      setObjectOpacity(object, index === 0 ? 1 : 0);
    });
  }, [isAnimating]);

  useFrame((_, delta) => {
    if (!isAnimating) return;

    const trucks = truckObjectsRef.current;
    if (!trucks.length) return;

    const currentIndex = activeTruckIndexRef.current % trucks.length;
    const currentTruck = trucks[currentIndex];
    if (!currentTruck) return;

    const MOVE_SPEED = 4.5;
    const EXIT_DISTANCE = 18;

    if (!waitingRef.current) {
      currentTruck.object.position.x += MOVE_SPEED * delta;

      const movedDistance =
        currentTruck.object.position.x - currentTruck.startPosition.x;

      if (movedDistance >= EXIT_DISTANCE) {
        currentTruck.object.visible = false;
        setObjectOpacity(currentTruck.object, 0);
        waitingRef.current = true;

        delayTimerRef.current = setTimeout(() => {
          const nextIndex = (currentIndex + 1) % trucks.length;
          const nextTruck = trucks[nextIndex];

          nextTruck.object.position.copy(nextTruck.startPosition);
          nextTruck.object.visible = true;
          setObjectOpacity(nextTruck.object, 1);

          activeTruckIndexRef.current = nextIndex;
          waitingRef.current = false;
          delayTimerRef.current = null;
        }, 500);
      }
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    const mesh = e.object as THREE.Mesh;
    const meshName = mesh.name || "";

    if (isIgnoredObject(meshName) || isAnimating) {
      if (hoveredMeshRef.current) {
        setMeshHoverTint(hoveredMeshRef.current, false);
        hoveredMeshRef.current = null;
      }
      document.body.style.cursor = "default";
      return;
    }

    e.stopPropagation();

    if (hoveredMeshRef.current !== mesh) {
      if (hoveredMeshRef.current) {
        setMeshHoverTint(hoveredMeshRef.current, false);
      }

      hoveredMeshRef.current = mesh;
      setMeshHoverTint(mesh, true);
    }

    document.body.style.cursor = "pointer";
  };

  const clearHover = () => {
    if (hoveredMeshRef.current) {
      setMeshHoverTint(hoveredMeshRef.current, false);
      hoveredMeshRef.current = null;
    }
    document.body.style.cursor = "default";
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    const mesh = e.object as THREE.Mesh;
    const meshName = mesh.name || "";

    e.stopPropagation();

    if (isIgnoredObject(meshName)) {
      clearHover();
      onDeselect();
      return;
    }

    if (isAnimating) return;

    const box = new THREE.Box3().setFromObject(mesh);
    const worldPos = box.getCenter(new THREE.Vector3());

    onSelect(meshName || "unnamed_part", worldPos);
  };

  return (
    <primitive
      object={centeredScene}
      scale={1}
      onPointerMove={handlePointerMove}
      onPointerOut={clearHover}
      onPointerMissed={clearHover}
      onClick={handleClick}
    />
  );
}

function InitialCameraSetup({
  controlsRef,
}: {
  controlsRef: React.RefObject<any>;
}) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.copy(INITIAL_CAMERA_POSITION);

    const orthoCamera = camera as THREE.OrthographicCamera;
    orthoCamera.zoom = INITIAL_ZOOM;
    orthoCamera.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.copy(INITIAL_TARGET);
      controlsRef.current.update();
    }

    camera.lookAt(INITIAL_TARGET);
  }, [camera, controlsRef]);

  return null;
}

function CameraAnimator({
  selectedTarget,
  controlsRef,
}: {
  selectedTarget: THREE.Vector3 | null;
  controlsRef: React.RefObject<any>;
}) {
  const { camera } = useThree();

  const desiredTarget = useRef<THREE.Vector3 | null>(null);
  const desiredCameraPosition = useRef<THREE.Vector3 | null>(null);
  const desiredZoom = useRef<number | null>(null);

  useEffect(() => {
    if (!controlsRef.current) return;

    const controls = controlsRef.current;
    const orthoCamera = camera as THREE.OrthographicCamera;

    if (selectedTarget) {
      const currentOffset = camera.position.clone().sub(controls.target);

      desiredTarget.current = selectedTarget.clone();
      desiredCameraPosition.current = selectedTarget.clone().add(currentOffset);
      desiredZoom.current = Math.min(orthoCamera.zoom * 1.35, 90);
    } else {
      const currentOffset = camera.position.clone().sub(controls.target);

      desiredTarget.current = INITIAL_TARGET.clone();
      desiredCameraPosition.current = INITIAL_TARGET.clone().add(currentOffset);
      desiredZoom.current = INITIAL_ZOOM;
    }
  }, [selectedTarget, camera, controlsRef]);

  useFrame(() => {
    if (!controlsRef.current) return;
    if (
      !desiredTarget.current ||
      !desiredCameraPosition.current ||
      desiredZoom.current === null
    ) {
      return;
    }

    const controls = controlsRef.current;
    const orthoCamera = camera as THREE.OrthographicCamera;

    controls.target.lerp(desiredTarget.current, 0.1);
    camera.position.lerp(desiredCameraPosition.current, 0.1);
    orthoCamera.zoom = THREE.MathUtils.lerp(
      orthoCamera.zoom,
      desiredZoom.current,
      0.1
    );
    orthoCamera.updateProjectionMatrix();
    controls.update();

    const targetDone = controls.target.distanceTo(desiredTarget.current) < 0.03;
    const cameraDone =
      camera.position.distanceTo(desiredCameraPosition.current) < 0.03;
    const zoomDone = Math.abs(orthoCamera.zoom - desiredZoom.current) < 0.05;

    if (targetDone && cameraDone && zoomDone) {
      desiredTarget.current = null;
      desiredCameraPosition.current = null;
      desiredZoom.current = null;
    }
  });

  return null;
}

export default function FactoryFloorViewer({
  modelUrl = "/models/p2.glb",
}: {
  modelUrl?: string;
}) {
  const controlsRef = useRef<any>(null);
  const [selectedPart, setSelectedPart] = useState<SelectedPart>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  return (
    <>
      <div className="relative h-full w-full">
        <div className="absolute left-4 top-4 z-20">
          <div className="relative">
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white shadow hover:bg-gray-50"
              aria-label="Open menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-black"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            {menuOpen && (
              <div className="mt-2 w-44 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    window.location.href = "/projects";
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm text-black hover:bg-gray-100"
                >
                  Back to Projects
                </button>

                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setIsAnimating((prev) => !prev);
                  }}
                  className="mt-1 block w-full rounded-lg px-3 py-2 text-left text-sm text-black hover:bg-gray-100"
                >
                  {isAnimating ? "Stop Animate" : "Animate"}
                </button>
              </div>
            )}
          </div>
        </div>

        <Canvas
          orthographic
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
          camera={{
            position: [-24, 24, -24],
            zoom: 55,
            near: 0.1,
            far: 3000,
          }}
        >
          <color attach="background" args={["#f5f5f5"]} />

          <ambientLight intensity={1.5} />
          <directionalLight position={[25, 35, 25]} intensity={1.6} />
          <directionalLight position={[-10, 10, -10]} intensity={0.5} />

          <InitialCameraSetup controlsRef={controlsRef} />

          <Suspense fallback={<Loader />}>
            <CenteredInteractiveModel
              modelUrl={modelUrl}
              onSelect={(name, position) => {
                setSelectedPart({ name, position });
              }}
              onDeselect={() => {
                if (!isAnimating) {
                  setSelectedPart(null);
                }
              }}
              isAnimating={isAnimating}
            />
          </Suspense>

          <CameraAnimator
            selectedTarget={selectedPart?.position ?? null}
            controlsRef={controlsRef}
          />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            enablePan={false}
            enableZoom
            enableRotate
            target={[0, 0, 0]}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 2.4}
            minZoom={30}
            maxZoom={90}
          />
        </Canvas>
      </div>

      {selectedPart && !isAnimating && (
        <InfoPanel
          name={selectedPart.name}
          close={() => setSelectedPart(null)}
        />
      )}
    </>
  );
}

useGLTF.preload("/models/p2.glb");