"use server"

import { Resend } from "resend"
import { z } from "zod"
import { verifyTurnstile } from "@/lib/turnstile"

const resend = new Resend(process.env.RESEND_API_KEY)

const TO_EMAIL = "milos.ljubojevic36@gmail.com"

const contactSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(1).max(5000),
  turnstileToken: z.string().optional(),
})

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
}

export async function sendContactEmail(data: unknown) {
  const parsed = contactSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: "Sva polja su obavezna." }
  }
  const { firstName, lastName, email, message, turnstileToken } = parsed.data

  const captchaOk = await verifyTurnstile(turnstileToken)
  if (!captchaOk) {
    return { success: false, error: "Verifikacija nije uspjela. Pokušajte ponovo." }
  }

  try {
    await resend.emails.send({
      from: "Pčelinjak Ljubojević <kontakt@pcelinjakljubojevicbijeljina.com>",
      to: TO_EMAIL,
      replyTo: email,
      subject: `Nova poruka od ${escapeHtml(firstName)} ${escapeHtml(lastName)} — Pčelinjak Ljubojević`,
      html: `
        <h2>Nova poruka sa sajta</h2>
        <p><strong>Ime:</strong> ${escapeHtml(firstName)} ${escapeHtml(lastName)}</p>
        <p><strong>E-mail:</strong> ${escapeHtml(email)}</p>
        <hr />
        <p>${escapeHtml(message).replace(/\n/g, "<br />")}</p>
      `,
    })

    return { success: true }
  } catch (err) {
    console.error("[Contact] Failed to send email:", err)
    return { success: false, error: "Greška pri slanju poruke. Pokušajte ponovo." }
  }
}
