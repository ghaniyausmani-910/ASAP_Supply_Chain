import { generateReference } from "@/lib/reference";

// POST /api/rfq — RFQ, cart, and BOM leads (§3 cross-flow contract).
// Stub: validates email, issues an authoritative ASAP-XXXXXX reference.
// Phase 2 wires this to the CRM/email pipeline.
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

  const reference = generateReference();
  const method = body.method || "rfq";

  // Simulate lead delivery latency.
  return Response.json({
    ok: true,
    reference,
    method,
    sla: "15 minutes",
    receivedAt: new Date().toISOString(),
  });
}
