"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import FactoryFloorViewer from "@/components/FactoryFloorViewer";

const secondaryDemoCards = [
  {
    title: "Sensor Network Replay",
    description:
      "Visualize historical IoT readings and replay edge events to debug anomalies and downtime.",
  },
  {
    title: "Predictive Maintenance View",
    description:
      "Track health metrics, detect drift, and preview failure risk across connected industrial assets.",
  },
];

export default function DemoPage() {
  const supabase = createClient();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const confirmLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold tracking-tight">Meida Demo</h1>
            <p className="mt-4 text-lg text-gray-600">
              Explore example digital twin experiences for IoT systems, factories,
              and connected assets.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/projects"
              className="rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Back to projects
            </Link>
            <button
              onClick={() => setShowLogoutModal(true)}
              className="rounded-xl bg-black px-4 py-2 text-sm text-white hover:opacity-85"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
              Demo Twin
            </div>

            <h2 className="text-3xl font-semibold">Factory Floor Twin</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600">
              Live equipment status, machine utilization, and event simulation
              across a smart factory floor.
            </p>

            <button className="mt-6 rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">
              View demo
            </button>

            <div className="mt-6">
              <FactoryFloorViewer />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {secondaryDemoCards.map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
                  Demo Twin
                </div>

                <h2 className="text-2xl font-semibold">{card.title}</h2>
                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {card.description}
                </p>

                <button className="mt-6 rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">
                  Preview
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8">
          <h3 className="text-2xl font-semibold">What Meida is building</h3>
          <p className="mt-3 max-w-3xl text-gray-600">
            Meida helps teams create digital twins for real-world systems by
            combining IoT telemetry, simulation, and operational visibility into
            one unified workspace.
          </p>
        </div>
      </div>

      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-2xl font-semibold">Log out?</h2>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to log out of your Meida account?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                disabled={loggingOut}
                className="rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                disabled={loggingOut}
                className="rounded-xl bg-black px-4 py-2 text-sm text-white hover:opacity-85 disabled:opacity-50"
              >
                {loggingOut ? "Logging out..." : "Yes, log out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}