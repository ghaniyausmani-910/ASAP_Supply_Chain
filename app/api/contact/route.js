import { generateReference } from "@/lib/reference";

// POST /api/contact — general contact / lead form (§3 Flow F). Fires
// contact_submit client-side; here we validate and acknowledge.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = (body.email || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "A valid email is required." }, { status: 422 });
  }
  if (!body.consent) {
    return Response.json({ error: "Consent is required." }, { status: 422 });
  }

  return Response.json({
    ok: true,
    reference: generateReference(),
    receivedAt: new Date().toISOString(),
  });
}
