"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { UserPlus, Loader2, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";
import PasswordInput from "@/components/PasswordInput";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();
  const { t } = useLanguage();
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
      setError(t("auth.register.passwordTooShort"));
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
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
          <h1 className="mt-4 font-display text-xl text-paper">{t("auth.register.checkEmailTitle")}</h1>
          <p className="mt-2 text-sm text-ink50">
            {t("auth.register.checkEmailDesc")} <span className="text-paper">{email}</span>
          </p>
          <Link href="/login" className="btn-secondary mt-6 w-full">
            {t("auth.register.backToLogin")}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="blueprint-bg min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-card border border-line bg-surface">
              <span className="font-display text-lg text-brass">D</span>
            </div>
            <div>
              <p className="font-display text-lg leading-none text-paper">DuitGue</p>
              <p className="label-caption">Personal Finance</p>
            </div>
          </div>
          <LanguageToggle />
        </div>

        <div className="panel p-6 sm:p-7">
          <h1 className="font-display text-2xl text-paper">{t("auth.register.title")}</h1>
          <p className="mt-1 text-sm text-ink50">{t("auth.register.subtitle")}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-caption mb-1.5 block">{t("auth.register.fullName")}</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
                placeholder={t("auth.register.fullNamePlaceholder")}
              />
            </div>
            <div>
              <label className="label-caption mb-1.5 block">{t("auth.login.email")}</label>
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
              <label className="label-caption mb-1.5 block">{t("auth.login.password")}</label>
              <PasswordInput
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("auth.register.passwordHint")}
              />
            </div>

            {error && (
              <p className="rounded-card border border-signal-red/40 bg-signal-redSoft px-3 py-2 text-sm text-signal-red">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              {loading ? t("auth.register.creating") : t("auth.register.create")}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-ink50">
            {t("auth.register.haveAccount")}{" "}
            <Link href="/login" className="text-brass hover:text-brass-light transition-colors">
              {t("auth.register.signIn")}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}