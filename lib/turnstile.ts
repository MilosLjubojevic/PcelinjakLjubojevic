export async function verifyTurnstile(token: string | undefined | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY

  // If Turnstile isn't configured yet, don't block the form — but once
  // TURNSTILE_SECRET_KEY is set, verification becomes mandatory.
  if (!secret) return true

  if (!token) return false

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret, response: token }),
      }
    )
    const data = await res.json()
    return data.success === true
  } catch (err) {
    console.error("[Turnstile] verification failed:", err)
    return false
  }
}
