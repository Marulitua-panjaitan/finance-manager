"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogIn, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("Email atau kata sandi salah. Coba lagi.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="blueprint-bg min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-card border border-line bg-surface">
            <span className="font-display text-lg text-brass">DG</span>
          </div>
          <div>
            <p className="font-display text-lg leading-none text-paper">DuitGue</p>
            <p className="label-caption">Personal Finance</p>
          </div>
        </div>

        <div className="panel p-6 sm:p-7">
          <h1 className="font-display text-2xl text-paper">Masuk ke akun Anda</h1>
          <p className="mt-1 text-sm text-ink50">Catat, pantau, dan rencanakan keuangan Anda.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-caption mb-1.5 block">Email</label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="nama@email.com"
              />
            </div>
            <div>
              <label className="label-caption mb-1.5 block">Kata sandi</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="rounded-card border border-signal-red/40 bg-signal-redSoft px-3 py-2 text-sm text-signal-red">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between text-sm">
            <Link href="/forgot-password" className="text-ink50 hover:text-brass transition-colors">
              Lupa kata sandi?
            </Link>
            <Link href="/register" className="text-brass hover:text-brass-light transition-colors">
              Buat akun
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-ink50">
          Data Anda dilindungi dengan Row Level Security di Supabase.
        </p>
      </div>
    </main>
  );
}
