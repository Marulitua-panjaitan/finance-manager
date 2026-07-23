"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Mail, CheckCircle2, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback?next=/login` : undefined,
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSent(true);
  }

  return (
    <main className="blueprint-bg min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <Link href="/login" className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink50 hover:text-paper">
          <ArrowLeft className="h-4 w-4" /> {t("auth.forgot.back")}
        </Link>

        <div className="panel p-6 sm:p-7">
          {sent ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-signal-green" />
              <h1 className="mt-4 font-display text-xl text-paper">{t("auth.forgot.sentTitle")}</h1>
              <p className="mt-2 text-sm text-ink50">
                {t("auth.forgot.sentDesc")} <span className="text-paper">{email}</span>
              </p>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl text-paper">{t("auth.forgot.title")}</h1>
              <p className="mt-1 text-sm text-ink50">{t("auth.forgot.subtitle")}</p>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="label-caption mb-1.5 block">{t("auth.login.email")}</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    placeholder="nama@email.com"
                  />
                </div>
                {error && (
                  <p className="rounded-card border border-signal-red/40 bg-signal-redSoft px-3 py-2 text-sm text-signal-red">
                    {error}
                  </p>
                )}
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                  {loading ? t("auth.forgot.sending") : t("auth.forgot.send")}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}