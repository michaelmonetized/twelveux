import { NextResponse } from "next/server"
import { z } from "zod"

import { SITE_URL } from "@/lib/registry-meta"

const MAX_BODY_BYTES = 2048

const waitlistSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  tier: z.enum(["pro", "team", "updates"]).default("pro"),
  company: z.string().max(200).optional(),
})

function isSafeWebhookUrl(raw: string): URL | null {
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return null
  }
  if (parsed.protocol !== "https:") return null
  const host = parsed.hostname.toLowerCase()
  if (
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "::1" ||
    host === "[::1]" ||
    host.startsWith("127.") ||
    host.startsWith("10.") ||
    host.startsWith("169.254.") ||
    host.startsWith("192.168.") ||
    host.startsWith("0.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    /^\[?(fc|fd|fe80|::ffff:)/i.test(host)
  ) {
    return null
  }
  return parsed
}

function jsonNoStore(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  })
}

export async function POST(request: Request) {
  const rawWebhook = process.env.WAITLIST_WEBHOOK_URL?.trim()
  if (!rawWebhook) {
    return jsonNoStore(
      {
        error:
          "Waitlist webhook is not configured yet. Watch releases on GitHub for launch updates.",
      },
      503
    )
  }

  const webhookUrl = isSafeWebhookUrl(rawWebhook)
  if (!webhookUrl) {
    return jsonNoStore(
      { error: "Waitlist delivery endpoint is misconfigured." },
      503
    )
  }

  const origin = request.headers.get("origin")
  if (origin && process.env.NODE_ENV === "production") {
    const allowedOrigins = new Set<string>([SITE_URL])
    const host = request.headers.get("host")
    if (host) allowedOrigins.add(`https://${host}`)
    if (!allowedOrigins.has(origin)) {
      return jsonNoStore({ error: "Invalid request origin." }, 403)
    }
  }

  const contentType = request.headers.get("content-type") ?? ""
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonNoStore({ error: "Content-Type must be application/json." }, 415)
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0")
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonNoStore({ error: "Request body is too large." }, 413)
  }

  let rawBody: string
  try {
    rawBody = await request.text()
  } catch {
    return jsonNoStore({ error: "Unable to read request body." }, 400)
  }

  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return jsonNoStore({ error: "Request body is too large." }, 413)
  }

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(rawBody)
  } catch {
    return jsonNoStore({ error: "Invalid JSON payload." }, 400)
  }

  const result = waitlistSchema.safeParse(parsedJson)
  if (!result.success) {
    return jsonNoStore(
      { error: result.error.issues[0]?.message ?? "Invalid submission." },
      400
    )
  }

  // Honeypot field filled by automated bots: acknowledge silently without forwarding.
  if (result.data.company && result.data.company.trim().length > 0) {
    return jsonNoStore({ ok: true }, 200)
  }

  try {
    const upstream = await fetch(webhookUrl.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: result.data.email,
        tier: result.data.tier,
        source: "twelveux",
        submittedAt: new Date().toISOString(),
      }),
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    })

    if (!upstream.ok) {
      return jsonNoStore(
        { error: "Unable to record your notification request right now." },
        502
      )
    }
  } catch {
    return jsonNoStore(
      { error: "Unable to reach the notification service right now." },
      502
    )
  }

  return jsonNoStore({ ok: true }, 200)
}
