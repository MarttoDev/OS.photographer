"use client";

import { useRef, useState } from "react";
import { checkPhone, COUNTRIES, DEFAULT_COUNTRY } from "@/lib/phone";

/**
 * Quote request form on a glass card.
 * On submit the button turns into a letter that flies into the card and disappears,
 * then a check mark pops in while the request is sent.
 */
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xaeokaep";
const NAME_MAX = 30;
const PROJECT_MAX = 300;
const EMAIL_MAX = 254;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  "w-full border-b border-white/30 bg-transparent py-2 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none";
const labelClass = "mb-1 block text-[10px] tracking-[0.3em] text-white/60 uppercase";
const errorClass = "mt-1 text-xs text-red-400";

type Phase = "idle" | "sending" | "sent";
type Errors = Partial<Record<"name" | "phone" | "email" | "project", string>>;

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState("");
  const [projectLength, setProjectLength] = useState(0);

  function clearError(field: keyof Errors) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate(data: FormData): { ok: true; phone: string } | { ok: false } {
    const next: Errors = {};
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const project = String(data.get("project") ?? "").trim();

    if (!name) next.name = "Escribe tu nombre.";
    else if (name.length > NAME_MAX) next.name = `Máximo ${NAME_MAX} caracteres.`;

    const phoneCheck = checkPhone(country, phone);
    if (!phoneCheck.ok) next.phone = phoneCheck.error;

    if (!email) next.email = "Escribe tu correo.";
    else if (email.length > EMAIL_MAX || !EMAIL_RE.test(email)) next.email = "Correo no válido. Revisa el @ y el dominio.";

    if (!project) next.project = "Cuéntame sobre tu proyecto.";
    else if (project.length > PROJECT_MAX) next.project = `Máximo ${PROJECT_MAX} caracteres.`;

    setErrors(next);
    if (Object.values(next).some(Boolean)) return { ok: false };
    return { ok: true, phone: phoneCheck.ok ? phoneCheck.value : "" };
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!FORMSPREE_ENDPOINT) return;
    setFormError(null);

    const data = new FormData(e.currentTarget);
    const result = validate(data);
    if (!result.ok) return;
    data.set("phone", result.phone);
    data.set("phone_country", country);

    setPhase("sending");
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      formRef.current?.reset();
      setPhone("");
      setProjectLength(0);
      setPhase("sent");
    } catch {
      setPhase("idle");
      setFormError("No se pudo enviar. Inténtalo de nuevo.");
    }
  }

  return (
    <div className="rounded-sm border border-white/10 bg-black/40 p-6 backdrop-blur-sm md:p-8">
      {phase !== "sent" && (
        <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-6 text-left">
          <div>
            <label htmlFor="cf-name" className={labelClass}>
              Nombre
            </label>
            <input
              id="cf-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={NAME_MAX}
              onChange={() => clearError("name")}
              className={inputClass}
            />
            {errors.name && <p className={errorClass}>{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="cf-phone" className={labelClass}>
              Número
            </label>
            <div className="flex items-end gap-3">
              <select
                aria-label="Código de país"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  clearError("phone");
                }}
                className="border-b border-white/30 bg-transparent py-2 text-sm text-white focus:border-white focus:outline-none *:bg-black"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} +{c.dial}
                  </option>
                ))}
              </select>
              <input
                id="cf-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearError("phone");
                }}
                onBlur={() => {
                  if (!phone) return;
                  const check = checkPhone(country, phone);
                  setErrors((prev) => ({ ...prev, phone: check.ok ? undefined : check.error }));
                }}
                placeholder={country === "CL" ? "9 1234 5678" : ""}
                aria-invalid={errors.phone ? true : undefined}
                className={inputClass}
              />
            </div>
            {errors.phone && <p className={errorClass}>{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="cf-email" className={labelClass}>
              Correo
            </label>
            <input
              id="cf-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={EMAIL_MAX}
              onChange={() => clearError("email")}
              className={inputClass}
            />
            {errors.email && <p className={errorClass}>{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="cf-project" className={labelClass}>
              Cuéntame sobre tu proyecto
            </label>
            <textarea
              id="cf-project"
              name="project"
              rows={4}
              maxLength={PROJECT_MAX}
              onChange={(e) => {
                setProjectLength(e.target.value.length);
                clearError("project");
              }}
              className={`${inputClass} resize-none`}
            />
            <div className="mt-1 flex justify-between">
              {errors.project ? <p className={errorClass}>{errors.project}</p> : <span />}
              <span className="text-[10px] tracking-widest text-white/40">
                {projectLength}/{PROJECT_MAX}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!FORMSPREE_ENDPOINT || phase === "sending"}
            className="mt-2 self-start border border-white/30 px-6 py-2 text-[10px] tracking-[0.3em] text-white/50 uppercase transition hover:border-white hover:text-white disabled:cursor-not-allowed disabled:hover:border-white/30 disabled:hover:text-white/50"
          >
            Enviar
          </button>
          {formError && <p className={errorClass}>{formError}</p>}
        </form>
      )}

      {phase === "sent" && (
        <div className="fade-in flex h-80 flex-col items-center justify-center gap-3 text-center" role="status">
          <p className="font-sans text-xl font-bold text-white uppercase">Enviado con éxito</p>
          <p className="text-sm text-white/60">Te respondo pronto.</p>
        </div>
      )}
    </div>
  );
}
