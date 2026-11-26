"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const OTP_SECONDS = 5 * 60;
const inputBase =
  "w-full border-b border-white/30 bg-transparent py-2 text-white placeholder:text-white/40 focus:border-white focus:outline-none";
const emailInputClass = `${inputBase} text-sm`;
const codeInputClass = `${inputBase} text-center text-lg tracking-[0.3em]`;
const labelClass = "mb-1 block text-[10px] tracking-[0.3em] text-white/60 uppercase";
const buttonClass =
  "mt-6 w-full border border-white/30 px-6 py-2 text-[10px] tracking-[0.3em] text-white uppercase transition hover:border-white disabled:cursor-not-allowed disabled:text-white/40";

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (step !== "code") return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [step]);

  // expiresAt is null when the user jumped straight to the code step with a code they already had.
  const secondsLeft = expiresAt ? Math.max(0, Math.ceil((expiresAt - now) / 1000)) : null;
  const expired = secondsLeft === 0;

  async function requestCode(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await fetch("/api/admin/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      // Same answer for every email, so the UI never reveals authorization.
      setStep("code");
      setCode("");
      setNow(Date.now());
      setExpiresAt(Date.now() + OTP_SECONDS * 1000);
      setMessage("Si el correo está autorizado, recibirás un código.");
    } catch {
      setMessage("No se pudo enviar la solicitud. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      if (res.ok) {
        router.replace("/admin");
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => null);
      setMessage(data?.message ?? "Código no válido o expirado.");
    } catch {
      setMessage("No se pudo verificar el código. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "email") {
    return (
      <form onSubmit={requestCode} className="flex flex-col gap-6">
        <div>
          <label htmlFor="admin-email" className={labelClass}>
            Correo
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={emailInputClass}
          />
        </div>
        <button type="submit" disabled={busy} className={buttonClass}>
          Enviar código
        </button>
        <button
          type="button"
          onClick={() => {
            setExpiresAt(null);
            setMessage(null);
            setStep("code");
          }}
          className="text-[10px] tracking-[0.3em] text-white/60 uppercase transition hover:text-white"
        >
          Ya tengo un código
        </button>
        {message && <p className="text-xs text-white/60">{message}</p>}
      </form>
    );
  }

  return (
    <form onSubmit={verifyCode} className="flex flex-col gap-6">
      <div>
        <label htmlFor="admin-email-2" className={labelClass}>
          Correo
        </label>
        <input
          id="admin-email-2"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={emailInputClass}
        />
      </div>
      <div>
        <label htmlFor="admin-code" className={labelClass}>
          Código de 6 dígitos
        </label>
        <input
          id="admin-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          required
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className={codeInputClass}
        />
      </div>
      <p className="text-xs text-white/60">
        {expired
          ? "El código ha caducado. Solicita otro."
          : secondsLeft === null
            ? "Escribe el código que te llegó por correo."
            : `Caduca en ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`}
      </p>
      <button type="submit" disabled={busy || expired || code.length !== 6} className={buttonClass}>
        Entrar
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => requestCode()}
        className="text-[10px] tracking-[0.3em] text-white/60 uppercase transition hover:text-white"
      >
        Solicitar otro código
      </button>
      {message && <p className="text-xs text-white/60">{message}</p>}
    </form>
  );
}
