import { afterEach, describe, expect, it, vi } from "vitest"

import { POST } from "./route"

const ORIGINAL_WEBHOOK = process.env.WAITLIST_WEBHOOK_URL

afterEach(() => {
  if (ORIGINAL_WEBHOOK === undefined) {
    delete process.env.WAITLIST_WEBHOOK_URL
  } else {
    process.env.WAITLIST_WEBHOOK_URL = ORIGINAL_WEBHOOK
  }
  vi.restoreAllMocks()
})

function jsonRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://twelveux.vercel.app/api/waitlist", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  })
}

describe("POST /api/waitlist", () => {
  it("fails fast with 503 and no-store when WAITLIST_WEBHOOK_URL is unset", async () => {
    delete process.env.WAITLIST_WEBHOOK_URL
    const res = await POST(jsonRequest({ email: "dev@example.com", tier: "pro" }))
    expect(res.status).toBe(503)
    expect(res.headers.get("cache-control")).toBe("no-store")
  })

  it("rejects non-HTTPS or private/loopback webhook URLs with 503", async () => {
    for (const badUrl of [
      "http://hooks.example.com/waitlist",
      "https://localhost/waitlist",
      "https://127.0.0.1/waitlist",
      "https://169.254.169.254/latest/meta-data",
      "https://10.0.0.1/hook",
      "https://192.168.1.5/hook",
      "https://[::ffff:127.0.0.1]/hook",
    ]) {
      process.env.WAITLIST_WEBHOOK_URL = badUrl
      const res = await POST(jsonRequest({ email: "dev@example.com", tier: "pro" }))
      expect(res.status, `Expected 503 for ${badUrl}`).toBe(503)
    }
  })

  it("rejects non-JSON Content-Type with 415", async () => {
    process.env.WAITLIST_WEBHOOK_URL = "https://hooks.example.com/waitlist"
    const res = await POST(
      new Request("https://twelveux.vercel.app/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: "email=dev@example.com",
      })
    )
    expect(res.status).toBe(415)
  })

  it("rejects oversized bodies (> 2 KB) with 413", async () => {
    process.env.WAITLIST_WEBHOOK_URL = "https://hooks.example.com/waitlist"
    const res = await POST(
      jsonRequest({ email: "dev@example.com", tier: "pro", extra: "a".repeat(2500) })
    )
    expect(res.status).toBe(413)
  })

  it("rejects invalid JSON and invalid emails with 400", async () => {
    process.env.WAITLIST_WEBHOOK_URL = "https://hooks.example.com/waitlist"
    const badJson = await POST(jsonRequest("{bad-json"))
    expect(badJson.status).toBe(400)

    const badEmail = await POST(jsonRequest({ email: "not-an-email", tier: "pro" }))
    expect(badEmail.status).toBe(400)
  })

  it("silently drops honeypot bot submissions without invoking upstream fetch", async () => {
    process.env.WAITLIST_WEBHOOK_URL = "https://hooks.example.com/waitlist"
    const fetchSpy = vi.spyOn(globalThis, "fetch")
    const res = await POST(
      jsonRequest({ email: "bot@example.com", tier: "pro", company: "SpamCorp" })
    )
    expect(res.status).toBe(200)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it("forwards valid submissions to the configured HTTPS webhook and returns 200", async () => {
    process.env.WAITLIST_WEBHOOK_URL = "https://hooks.example.com/waitlist"
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ received: true }), { status: 200 }))

    const res = await POST(jsonRequest({ email: "builder@example.com", tier: "team" }))
    expect(res.status).toBe(200)
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const [url, init] = fetchSpy.mock.calls[0]
    expect(url).toBe("https://hooks.example.com/waitlist")
    expect(init?.redirect).toBe("error")
    const sent = JSON.parse(String(init?.body)) as { email: string; tier: string; source: string }
    expect(sent.email).toBe("builder@example.com")
    expect(sent.tier).toBe("team")
    expect(sent.source).toBe("twelveux")
  })

  it("returns 502 when upstream webhook returns error or rejects", async () => {
    process.env.WAITLIST_WEBHOOK_URL = "https://hooks.example.com/waitlist"
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("err", { status: 500 }))
    const upstreamErr = await POST(jsonRequest({ email: "builder@example.com", tier: "pro" }))
    expect(upstreamErr.status).toBe(502)

    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("timeout"))
    const networkErr = await POST(jsonRequest({ email: "builder@example.com", tier: "pro" }))
    expect(networkErr.status).toBe(502)
  })
})
