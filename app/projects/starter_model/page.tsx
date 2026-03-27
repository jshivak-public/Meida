"use client";

import Link from "next/link";
import FactoryFloorViewer from "@/components/FactoryFloorViewer";

export default function StarterModelPage() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#f5f5f5]">

      <FactoryFloorViewer modelUrl="/models/p2.glb" />
    </main>
  );
}