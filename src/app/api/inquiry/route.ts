import { getCategory } from "@/content/categories";
import { DIRECTIONS, INCOTERMS, makeReference, validateInquiry, type InquiryInput } from "@/lib/inquiry";

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let raw: Partial<InquiryInput>;
  try {
    raw = (await request.json()) as Partial<InquiryInput>;
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }

  const ref = makeReference();

  // Honeypot: real visitors never see this field.
  if (clip(raw.website, 200)) return json({ ok: true, ref });

  const invalid = validateInquiry(raw);
  if (invalid.length) return json({ ok: false, error: "invalid", fields: invalid }, 422);

  const data = {
    name: clip(raw.name, 120),
    company: clip(raw.company, 160),
    email: clip(raw.email, 200),
    phone: clip(raw.phone, 40),
    category: clip(raw.category, 60),
    direction: (DIRECTIONS as readonly string[]).includes(clip(raw.direction, 10)) ? clip(raw.direction, 10) : "unsure",
    country: clip(raw.country, 2).toUpperCase(),
    message: clip(raw.message, 4000),
    incoterm: (INCOTERMS as readonly string[]).includes(clip(raw.incoterm, 3)) ? clip(raw.incoterm, 3) : "",
    locale: raw.locale === "tr" ? "tr" : "en",
  };

  const cat = getCategory(data.category);
  const subject = `[${ref}] Gate ${cat?.gate ?? "?"} · ${data.company} · ${data.country}`;
  const text = [
    `Reference: ${ref}`,
    `Gate: ${cat?.gate ?? "?"} — ${cat?.name.en ?? data.category}`,
    `Direction: ${data.direction}`,
    `Country: ${data.country}`,
    `Incoterms rule: ${data.incoterm || "not given"}`,
    "",
    `Name: ${data.name}`,
    `Company: ${data.company}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || "not given"}`,
    `Site language: ${data.locale}`,
    "",
    "Products and quantity:",
    data.message,
  ].join("\n");

  const key = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO;

  if (key && to) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.INQUIRY_FROM ?? "Kadi Global website <onboarding@resend.dev>",
        to: to.split(",").map((x) => x.trim()),
        reply_to: data.email,
        subject,
        text,
      }),
    }).catch(() => null);
    if (!res || !res.ok) return json({ ok: false, error: "send_failed" }, 502);
    return json({ ok: true, ref });
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`[inquiry] email delivery not configured; logging instead\n${subject}\n${text}`);
    return json({ ok: true, ref });
  }

  return json({ ok: false, error: "unavailable" }, 503);
}
