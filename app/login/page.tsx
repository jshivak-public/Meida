"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMessage("Invalid email or password");
      setLoading(false);
      return;
    }

    window.location.href = "/projects";
  };

  const inputStyle = (hasError: boolean) =>
    `w-full rounded-xl border px-4 py-3 outline-none transition ${
      hasError
        ? "border-red-500 focus:border-red-600"
        : "border-gray-300 focus:border-black"
    }`;

  return (
    <main className="min-h-screen bg-white text-black">
      <div className="absolute left-1 top-1">
      </div>

      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <h1 className="text-4xl font-bold tracking-tight">Login</h1>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to your account.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            {errorMessage && (
              <p className="text-sm text-red-600 font-medium">
                {errorMessage}
              </p>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMessage("");
                }}
                className={inputStyle(!!errorMessage)}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Password</label>
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMessage("");
                }}
                className={inputStyle(!!errorMessage)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-black px-6 py-3 text-white transition hover:opacity-85 disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-600">
            Don’t have an account?{" "}
            <Link
              href="/signup"
              className="underline underline-offset-4 hover:text-black"
            >
              Create account
            </Link>
          </p>

          <p className="mt-3 text-center text-sm">
            <Link
              href="/"
              className="text-gray-500 underline underline-offset-4 hover:text-black"
            >
              Back to home
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}