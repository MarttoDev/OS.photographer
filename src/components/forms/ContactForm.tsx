/**
 * Quote request form. Presentational only for now: no submit handler yet.
 * To connect later, set the Formspree endpoint as `action` and enable the button.
 */
const inputClass =
  "w-full border-b border-white/30 bg-transparent py-2 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none";
const labelClass = "mb-1 block text-[10px] tracking-[0.3em] text-white/60 uppercase";

export function ContactForm() {
  return (
    <form className="flex flex-col gap-6 text-left" onSubmit={(e) => e.preventDefault()}>
      <div>
        <label htmlFor="cf-name" className={labelClass}>
          Nombre
        </label>
        <input id="cf-name" name="name" type="text" autoComplete="name" required className={inputClass} />
      </div>

      <div>
        <label htmlFor="cf-phone" className={labelClass}>
          Número
        </label>
        <input id="cf-phone" name="phone" type="tel" autoComplete="tel" required className={inputClass} />
      </div>

      <div>
        <label htmlFor="cf-email" className={labelClass}>
          Correo
        </label>
        <input id="cf-email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>

      <div>
        <label htmlFor="cf-project" className={labelClass}>
          Cuéntame sobre tu proyecto
        </label>
        <textarea id="cf-project" name="project" rows={4} required className={`${inputClass} resize-none`} />
      </div>

      <button
        type="submit"
        disabled
        className="mt-2 self-start border border-white/30 px-6 py-2 text-[10px] tracking-[0.3em] text-white/50 uppercase disabled:cursor-not-allowed"
      >
        Enviar
      </button>
    </form>
  );
}
