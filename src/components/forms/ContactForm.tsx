/**
 * Quote request card. Presentational only for now: no submit handler.
 * To connect later, set the Formspree endpoint and wire onSubmit / action.
 */
const inputClass =
  "w-full border-b border-white/30 bg-transparent py-2 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none";
const labelClass = "mb-1 block text-[10px] tracking-[0.3em] text-white/60 uppercase";

export function ContactForm() {
  return (
    <form
      aria-label="Solicitar cotización"
      className="flex flex-col gap-6 border border-white/10 bg-black/80 p-8 backdrop-blur-md"
    >
      <p className="text-xs tracking-[0.3em] text-white uppercase">Cotizar una sesión</p>

      <label className="block">
        <span className={labelClass}>Nombre</span>
        <input name="name" type="text" autoComplete="name" className={inputClass} placeholder="Tu nombre" />
      </label>

      <label className="block">
        <span className={labelClass}>WhatsApp</span>
        <input name="whatsapp" type="tel" autoComplete="tel" className={inputClass} placeholder="+56 9 1234 5678" />
      </label>

      <label className="block">
        <span className={labelClass}>Tipo de sesión</span>
        <select name="session_type" defaultValue="" className={`${inputClass} appearance-none`}>
          <option value="" disabled className="bg-black">
            Elige una opción
          </option>
          <option value="commissions" className="bg-black">Commissions</option>
          <option value="fashion" className="bg-black">Fashion</option>
          <option value="editorial" className="bg-black">Editorial</option>
          <option value="otro" className="bg-black">Otro</option>
        </select>
      </label>

      <label className="block">
        <span className={labelClass}>Mensaje</span>
        <textarea name="message" rows={3} className={`${inputClass} resize-none`} placeholder="Fecha, lugar, idea…" />
      </label>

      <button
        type="button"
        disabled
        className="mt-2 border border-white bg-white py-3 text-xs tracking-[0.3em] text-black uppercase transition disabled:cursor-not-allowed disabled:opacity-40"
      >
        Enviar solicitud
      </button>
    </form>
  );
}
