const contacts = [
  { icon: '📞', label: 'Telefon', value: '+387 61 123 456' },
  { icon: '✉️', label: 'Email', value: 'info@classiccuts.ba' },
  { icon: '📍', label: 'Lokacija', value: 'Bihać, Bosna i Hercegovina' },
  {
    icon: '🕒',
    label: 'Radno vrijeme',
    value: 'Pon - Pet 08:00 - 20:00, Subota 09:00 - 18:00',
  },
]

function ContactSection() {
  const handleLoginClick = () => {
    document.getElementById('home')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })

    window.setTimeout(() => {
      window.dispatchEvent(new Event('highlight-login-card'))
    }, 450)
  }

  return (
    <section id="contact" className="border-t border-amber-200/10 py-14 sm:py-16">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-14 xl:px-20">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/70">
          Kontakt
        </p>

        <h2 className="mt-4 max-w-3xl break-words text-3xl font-black leading-tight text-stone-50 sm:text-4xl lg:text-5xl">
          Rezervacija počinje jednim klikom.
        </h2>

        <p className="mt-4 max-w-2xl text-base leading-7 text-stone-300">
          Javite nam se za informacije o salonu ili se prijavite u aplikaciju i
          upravljajte terminima na jednom mjestu.
        </p>

        <div className="mt-8 grid min-w-0 gap-4 sm:mt-10 sm:grid-cols-2 xl:grid-cols-4">
          {contacts.map((contact) => (
            <article
              key={contact.label}
              className="flex min-h-44 min-w-0 flex-col justify-between rounded-2xl border border-amber-200/10 bg-white/[0.03] p-5 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-amber-200/25 hover:bg-white/[0.05] sm:min-h-48"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200/15 bg-amber-200/10 text-xl text-amber-200">
                {contact.icon}
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-200/70">
                  {contact.label}
                </p>
                <p className="mt-3 text-lg font-semibold leading-7 text-white">
                  {contact.value}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-4 min-w-0 rounded-2xl border border-amber-200/10 bg-emerald-950/35 p-4 backdrop-blur sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-200/70">
            Mapa lokacije
          </p>
          <div className="mt-5 grid h-56 place-items-center rounded-2xl border border-amber-200/10 bg-black/35 text-sm font-semibold uppercase tracking-[0.24em] text-stone-400">
            Bihać centar
          </div>
        </div>

        <div className="mt-4 flex min-w-0 flex-col gap-5 rounded-2xl border border-amber-200/10 bg-white/[0.03] p-4 backdrop-blur-xl sm:p-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h3 className="break-words text-xl font-black leading-tight text-stone-50 sm:text-2xl">
              Spremni za novi termin?
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-stone-300">
              Prijavite se ili kreirajte nalog i upravljajte svojim terminima
              kroz aplikaciju.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoginClick}
            className="inline-flex min-h-11 shrink-0 justify-center rounded-2xl bg-amber-200 px-6 py-4 text-sm font-bold uppercase tracking-[0.14em] text-emerald-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#d6b56c] sm:tracking-[0.2em]"
          >
            Prijavi se
          </button>
        </div>
      </div>
    </section>
  )
}

export default ContactSection
