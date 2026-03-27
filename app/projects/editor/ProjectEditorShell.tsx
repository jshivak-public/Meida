"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BlankTwinWorkspace from "@/components/BlankTwinWorkspace";

export default function ProjectEditorShell({
  projectId,
}: {
  projectId: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-white">
      <div className="absolute left-4 top-4 z-30" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Open project menu"
          aria-expanded={menuOpen}
          className="group flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white/95 shadow-sm backdrop-blur transition hover:shadow-md active:scale-[0.98]"
        >
          <div className="flex flex-col gap-1.5">
            <span className="block h-0.5 w-5 rounded-full bg-black transition group-hover:w-4" />
            <span className="block h-0.5 w-5 rounded-full bg-black" />
            <span className="block h-0.5 w-5 rounded-full bg-black transition group-hover:w-4" />
          </div>
        </button>

        <div
          className={`absolute left-0 mt-3 w-64 origin-top-left rounded-2xl border border-gray-200 bg-white/95 p-2 shadow-xl backdrop-blur transition-all duration-150 ${
            menuOpen
              ? "pointer-events-auto scale-100 opacity-100"
              : "pointer-events-none scale-95 opacity-0"
          }`}
        >
          <div className="border-b border-gray-100 px-3 pb-3 pt-2">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-gray-400">
              Project
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-black">
              {projectId}
            </p>
          </div>

          <div className="mt-2 space-y-1">
            <Link
              href="/projects"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-black transition hover:bg-gray-100"
              onClick={() => setMenuOpen(false)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-gray-600"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M12.707 15.707a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 111.414 1.414L8.414 10l4.293 4.293a1 1 0 010 1.414z"
                  clipRule="evenodd"
                />
              </svg>
              Back to Projects
            </Link>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                window.location.reload();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-black transition hover:bg-gray-100"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-gray-600"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M4 4v5h.582a6 6 0 111.356 6.09 1 1 0 10-1.826.814A8 8 0 104 7h0V4a1 1 0 112 0z" />
              </svg>
              Reset View
            </button>
          </div>
        </div>
      </div>

      <div className="absolute right-4 top-4 z-20 rounded-2xl border border-gray-200 bg-white/85 px-4 py-2 shadow-sm backdrop-blur">
        <p className="text-xs uppercase tracking-[0.18em] text-gray-400">
          Digital Twin Editor
        </p>
        <p className="mt-1 max-w-[220px] truncate text-sm font-semibold text-black">
          {projectId}
        </p>
      </div>

    </main>
  );
}