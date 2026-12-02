"use client"

import { useState } from "react"
import { Clock, Loader2, Mail, MessageCircle, MapPin, Phone, ArrowUpRight, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { sendContactEmail } from "@/app/contact/actions"
import { trackEvent } from "@/lib/analytics"
import { site } from "@/lib/site-config"
import { TurnstileWidget } from "@/components/turnstile-widget"
import { cn } from "@/lib/utils"

const topics = ["Narudžba meda i proizvoda", "Matice, rojevi i društva", "Posjeta pčelinjaku", "Nešto drugo"]

type Errors = Partial<Record<"firstName" | "lastName" | "email" | "message", string>>

export function ContactSection() {
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState("")
  const [topic, setTopic] = useState(topics[0])
  const [errors, setErrors] = useState<Errors>({})

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const firstName = String(formData.get("firstName") ?? "").trim()
    const lastName = String(formData.get("lastName") ?? "").trim()
    const email = String(formData.get("email") ?? "").trim()
    const message = String(formData.get("message") ?? "").trim()

    const next: Errors = {}
    if (!firstName) next.firstName = "Upišite ime."
    if (!lastName) next.lastName = "Upišite prezime."
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Upišite ispravnu e-mail adresu."
    if (message.length < 2) next.message = "Napišite nam kratku poruku."
    setErrors(next)
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0]
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }

    setSending(true)
    const result = await sendContactEmail({
      firstName,
      lastName,
      email,
      message: `Tema: ${topic}\n\n${message}`,
      turnstileToken,
    })
    setSending(false)

    if (result.success) {
      trackEvent("generate_lead", { form_name: "contact", topic })
      setSent(true)
      form.reset()
    } else {
      toast.error(result.error ?? "Poruka nije poslana. Pokušajte ponovo ili nas nazovite.")
    }
  }

  return (
    <section id="kontakt" className="scroll-mt-24 bg-secondary/60 py-20 md:py-28">
      <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow">Kontakt</p>
          <h2 className="heading-lg mt-5 text-foreground">Javite nam se, rado ćemo pomoći</h2>
          <p className="lead mt-5">
            Imate pitanje o medu, rojevima ili maticama, ili želite doći po med na pčelinjak?
            Najbrže ćete nas dobiti telefonom ili na Viberu.
          </p>

          <div className="mt-10 space-y-3">
            {site.phones.map((p, i) => (
              <a
                key={p.href}
                href={p.href}
                onClick={() => trackEvent("click_to_call", { phone: p.display })}
                className="group flex items-center justify-between rounded-xl bg-card px-5 py-4 ring-1 ring-border transition-shadow hover:shadow-md hover:shadow-black/5"
              >
                <span className="flex items-center gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Phone className="h-4 w-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {i === 0 ? "Pozovite nas" : "Drugi broj"}
                    </span>
                    <span className="block font-serif text-xl text-foreground">{p.display}</span>
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden />
              </a>
            ))}
            <a
              href={site.viber.href}
              className="group flex items-center justify-between rounded-xl bg-card px-5 py-4 ring-1 ring-border transition-shadow hover:shadow-md hover:shadow-black/5"
            >
              <span className="flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7360f2]/10 text-[#7360f2]">
                  <MessageCircle className="h-4 w-4" aria-hidden />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    {site.viber.label}
                  </span>
                  <span className="block font-serif text-xl text-foreground">Viber: {site.viber.display}</span>
                  <span className="block text-sm text-muted-foreground">{site.viber.note}</span>
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden />
            </a>
          </div>

          <ul className="mt-8 space-y-6">
            <InfoRow icon={MapPin} label="Adresa pčelinjaka">
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
                {site.address.street}, {site.address.postalCode} {site.address.city}
              </a>
              <span className="block text-muted-foreground">Otvorite lokaciju u Google mapama</span>
            </InfoRow>
            <InfoRow icon={Clock} label="Kada možete doći">
              {site.hours.weekend}
              <span className="block text-muted-foreground">{site.hours.weekdays}</span>
            </InfoRow>
            <InfoRow icon={Mail} label="E-mail">
              <a href={`mailto:${site.email}`} className="break-all underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
                {site.email}
              </a>
            </InfoRow>
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[1.5rem] bg-card p-6 ring-1 ring-border sm:p-8 md:p-10">
            {sent ? (
              <div className="flex min-h-[26rem] flex-col items-center justify-center text-center" role="status">
                <CheckCircle2 className="h-12 w-12 text-olive" aria-hidden />
                <h3 className="mt-5 font-serif text-3xl text-foreground">Hvala, poruka je stigla!</h3>
                <p className="mt-3 max-w-sm text-muted-foreground">
                  Odgovorit ćemo vam na e-mail što prije. Ako je hitno, slobodno nas nazovite.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-8 text-sm font-semibold text-primary underline underline-offset-4"
                >
                  Pošaljite još jednu poruku
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <h3 className="font-serif text-2xl text-foreground">Pošaljite poruku</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Sva polja su obavezna.</p>
                </div>

                <fieldset>
                  <legend className="mb-2.5 text-sm font-medium text-foreground">O čemu se radi?</legend>
                  <div className="flex flex-wrap gap-2">
                    {topics.map((t) => (
                      <label
                        key={t}
                        className={cn(
                          "cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                          topic === t
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-foreground/80 hover:border-foreground/30"
                        )}
                      >
                        <input
                          type="radio"
                          name="topic"
                          value={t}
                          checked={topic === t}
                          onChange={() => setTopic(t)}
                          className="sr-only"
                        />
                        {t}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Ime" name="firstName" autoComplete="given-name" error={errors.firstName} />
                  <Field label="Prezime" name="lastName" autoComplete="family-name" error={errors.lastName} />
                </div>
                <Field label="E-mail" name="email" type="email" autoComplete="email" inputMode="email" error={errors.email} hint="Na ovu adresu šaljemo odgovor." />
                <Field
                  label="Poruka"
                  name="message"
                  textarea
                  error={errors.message}
                  placeholder="Npr. koliko meda vam treba, za koji grad je dostava ili kada biste došli."
                />

                <TurnstileWidget onVerify={setTurnstileToken} />

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-8 text-[0.95rem] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60 sm:w-auto"
                >
                  {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                  {sending ? "Šaljemo…" : "Pošaljite poruku"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  children: React.ReactNode
}) {
  return (
    <li className="flex gap-4">
      <Icon className="mt-1 h-5 w-5 shrink-0 text-olive" aria-hidden />
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
        <div className="mt-1 text-[0.98rem] text-foreground">{children}</div>
      </div>
    </li>
  )
}

function Field({
  label,
  name,
  error,
  hint,
  textarea,
  ...rest
}: {
  label: string
  name: string
  error?: string
  hint?: string
  textarea?: boolean
} & React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = `contact-${name}`
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const cls = cn(
    "w-full rounded-lg border bg-background px-4 text-[0.98rem] text-foreground placeholder:text-muted-foreground/70 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
    error ? "border-destructive" : "border-input"
  )
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
      </label>
      {textarea ? (
        <textarea
          id={id}
          name={name}
          rows={5}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(cls, "resize-y py-3")}
          {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={id}
          name={name}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(cls, "h-12")}
          {...(rest as React.InputHTMLAttributes<HTMLInputElement>)}
        />
      )}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-destructive">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}
