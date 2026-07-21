"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { UserPlus, Loader2, CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (data.session) {
      await supabase.rpc("seed_default_categories", { p_user_id: data.user?.id });
      router.push("/dashboard");
      router.refresh();
    } else {
      setDone(true);
    }
  }

  if (done) {
    return (
      <main className="blueprint-bg min-h-screen flex items-center justify-center px-6 py-12">
        <div className="panel w-full max-w-sm p-7 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-signal-green" />
          <h1 className="mt-4 font-display text-xl text-paper">Cek email Anda</h1>
          <p className="mt-2 text-sm text-ink50">
            Kami mengirim tautan konfirmasi ke <span className="text-paper">{email}</span>. Klik tautan itu untuk mengaktifkan akun.
          </p>
          <Link href="/login" className="btn-secondary mt-6 w-full">
            Kembali ke halaman masuk
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="blueprint-bg min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-card border border-line bg-surface">
            <span className="font-display text-lg text-brass">D</span>
          </div>
          <div>
            <p className="font-display text-lg leading-none text-paper">DuitGue</p>
            <p className="label-caption">Personal Finance</p>
          </div>
        </div>

        <div className="panel p-6 sm:p-7">
          <h1 className="font-display text-2xl text-paper">Buat akun baru</h1>
          <p className="mt-1 text-sm text-ink50">Mulai kelola keuangan Anda dalam hitungan menit.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-caption mb-1.5 block">Nama lengkap</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
                placeholder="Nama Anda"
              />
            </div>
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
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="Minimal 6 karakter"
              />
            </div>

            {error && (
              <p className="rounded-card border border-signal-red/40 bg-signal-redSoft px-3 py-2 text-sm text-signal-red">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              {loading ? "Memproses..." : "Buat akun"}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-ink50">
            Sudah punya akun?{" "}
            <Link href="/login" className="text-brass hover:text-brass-light transition-colors">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
