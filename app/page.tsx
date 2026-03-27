"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const text = "Meida";
  const [displayed, setDisplayed] = useState("");
  const router = useRouter();

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i === text.length) clearInterval(interval);
    }, 350);

    return () => clearInterval(interval);
  }, []);

  // Press any key
  useEffect(() => {
    const handleKey = () => router.push("/login");
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [router]);

  return (
    <main
      onClick={() => router.push("/login")}
      className="bg-white text-black cursor-pointer"
    >
      <section className="relative flex min-h-screen flex-col overflow-hidden items-center justify-center px-6 text-center">

        <h1 className="text-8xl font-bold tracking-tight sm:text-9xl">
          {displayed}
          <span className="animate-pulse">|</span>
        </h1>

        <p className="mt-10 animate-[hoverPulse_2.2s_ease-in-out_infinite] text-sm tracking-wide text-black">
          (press any button to continue)
        </p>

        <style jsx>{`
          @keyframes hoverPulse {
            0%,
            100% {
              opacity: 0.5;
              transform: scale(1.25);
            }
            50% {
              opacity: 0.9;
              transform: scale(1.25);
            }
          }
        `}</style>
      </section>
    </main>
  );
}