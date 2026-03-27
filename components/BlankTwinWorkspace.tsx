"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const INITIAL_CAMERA_POSITION = new THREE.Vector3(-24, 24, -24);
const INITIAL_TARGET = new THREE.Vector3(0, 0, 0);
const INITIAL_ZOOM = 55;

type AssetCard = {
  id: string;
  name: string;
  fileLabel: string;
};

const ASSETS: AssetCard[] = [
  { id: "factory", name: "Factory Layout", fileLabel: "factory.glb" },
  { id: "jimmy", name: "Jimmy Model", fileLabel: "jimmy.glb" },
  { id: "prototype", name: "Prototype", fileLabel: "prototype.glb" },
  { id: "p2", name: "P2 Model", fileLabel: "p2.glb" },
];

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

function SceneGrid() {
  const grid = useMemo(() => {
    const helper = new THREE.GridHelper(120, 60, "#bfd7ff", "#d9e8ff");
    const material = helper.material as THREE.Material | THREE.Material[];

    if (Array.isArray(material)) {
      material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.55;
      });
    } else {
      material.transparent = true;
      material.opacity = 0.55;
    }

    helper.position.set(0, 0, 0);
    return helper;
  }, []);

  useEffect(() => {
    return () => {
      grid.geometry.dispose();
      const material = grid.material as THREE.Material | THREE.Material[];
      if (Array.isArray(material)) {
        material.forEach((m) => m.dispose());
      } else {
        material.dispose();
      }
    };
  }, [grid]);

  return <primitive object={grid} />;
}

function CameraModeManager({
  controlsRef,
  cameraMode,
}: {
  controlsRef: React.RefObject<any>;
  cameraMode: "isometric" | "direct";
}) {
  const { camera } = useThree();

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const orthoCamera = camera as THREE.OrthographicCamera;

    if (cameraMode === "isometric") {
        const preservedZoom = orthoCamera.zoom;

        camera.position.copy(INITIAL_CAMERA_POSITION);
        controls.target.copy(INITIAL_TARGET);

        controls.enableRotate = true;
        controls.enablePan = false;
        controls.enableZoom = true;

        controls.mouseButtons = {
            LEFT: THREE.MOUSE.ROTATE,
            MIDDLE: -1 as THREE.MOUSE,
            RIGHT: -1 as THREE.MOUSE,
        };

        controls.minPolarAngle = Math.PI / 5;
        controls.maxPolarAngle = Math.PI / 2.15;
        controls.minZoom = 6;
        controls.maxZoom = 130;

        orthoCamera.zoom = THREE.MathUtils.clamp(
            preservedZoom,
            controls.minZoom,
            controls.maxZoom
        );
        orthoCamera.updateProjectionMatrix();

        controls.update();
        camera.lookAt(INITIAL_TARGET);
        return;
    }

    controls.enableRotate = true;
    controls.enablePan = true;
    controls.enableZoom = true;

    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: THREE.MOUSE.DOLLY,
    };

    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    controls.minZoom = 10;
    controls.maxZoom = 300;

    controls.update();
  }, [camera, cameraMode, controlsRef]);

  return null;
}

export default function BlankTwinWorkspace() {
  const controlsRef = useRef<any>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [escapeMenuOpen, setEscapeMenuOpen] = useState(false);
  const [cameraMode, setCameraMode] = useState<"isometric" | "direct">(
    "isometric"
  );

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setEscapeMenuOpen((prev) => !prev);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-white">
      {escapeMenuOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/15">
          <div className="flex min-w-[260px] flex-col items-center gap-4 rounded-2xl bg-white px-10 py-8 shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setEscapeMenuOpen(false);
                window.location.href = "/projects";
              }}
              className="text-lg font-medium text-black hover:underline"
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => {
                setEscapeMenuOpen(false);
                alert("Options coming soon");
              }}
              className="text-lg font-medium text-black hover:underline"
            >
              Options
            </button>

            <button
              type="button"
              onClick={() => {
                setCameraMode((prev) =>
                  prev === "isometric" ? "direct" : "isometric"
                );
                setEscapeMenuOpen(false);
              }}
              className="text-lg font-medium text-black hover:underline"
            >
              {cameraMode === "isometric"
                ? "Direct View"
                : "Isometric View"}
            </button>
          </div>
        </div>
      )}

      <div className="absolute left-4 top-4 z-30">
        <button
          type="button"
          onClick={() => setIsEditMode((prev) => !prev)}
          className={`rounded-xl border px-4 py-2.5 text-sm font-semibold shadow-md transition ${
            isEditMode
              ? "border-blue-200 bg-blue-600 text-white hover:bg-blue-700"
              : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
          }`}
        >
          {isEditMode ? "View" : "Edit"}
        </button>
      </div>

      <div
        className={`absolute right-0 top-0 z-20 h-full transition-transform duration-300 ${
          isEditMode ? "translate-x-0" : "translate-x-[300px]"
        }`}
      >
        <aside className="flex h-full min-h-0 w-[300px] flex-col border-l border-gray-200 bg-white shadow-lg">
          <div className="border-b border-gray-100 px-4 py-4">
            <p className="text-sm font-semibold text-black">Assets</p>
            <p className="mt-1 text-xs text-gray-500">
              Models that will later be draggable onto the grid
            </p>
          </div>

          <div className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto p-3 scroll-smooth">
            {ASSETS.map((asset) => (
              <button
                key={asset.id}
                type="button"
                className="w-full rounded-xl border border-gray-200 bg-white p-3 text-left shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex h-20 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-sm font-medium text-gray-600">
                  Preview
                </div>

                <div className="mt-3">
                  <p className="truncate text-sm font-semibold text-black">
                    {asset.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {asset.fileLabel}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </aside>
      </div>

      <Canvas
        orthographic
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{
          position: [-24, 24, -24],
          zoom: 55,
          near: 0.1,
          far: 3000,
        }}
      >
        <color attach="background" args={["#ffffff"]} />
        <ambientLight intensity={1.05} />
        <directionalLight position={[25, 35, 25]} intensity={1.05} />
        <directionalLight position={[-10, 10, -10]} intensity={0.25} />

        <InitialCameraSetup controlsRef={controlsRef} />
        <CameraModeManager controlsRef={controlsRef} cameraMode={cameraMode} />
        <SceneGrid />

        <mesh position={[0, 0.05, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#94a3b8" transparent opacity={0.65} />
        </mesh>

        <OrbitControls
            ref={controlsRef}
            makeDefault
            enabled={!escapeMenuOpen}
            target={[0, 0, 0]}
        />
      </Canvas>
    </div>
  );
}