import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("CONTROL_APP_URL") || "null",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const allowedPermissions = new Set(["messages", "partnerships", "registrations"]);
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]!);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  const origin = req.headers.get("origin");
  const controlUrl = Deno.env.get("CONTROL_APP_URL");
  if (!controlUrl) return json({ error: "URL du panneau de contrôle non configurée." }, 503);
  if (origin && new URL(origin).origin !== new URL(controlUrl).origin) {
    return json({ error: "Origine non autorisée." }, 403);
  }

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Authentification requise." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("RESEND_FROM_EMAIL");
  if (!serviceKey || !resendKey || !fromEmail) {
    return json({ error: "Le service d’invitation n’est pas encore configuré." }, 503);
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerError } = await callerClient.auth.getUser();
  if (callerError || !callerData.user || callerData.user.app_metadata?.role !== "ladaps_admin") {
    return json({ error: "Seul l’administrateur général peut envoyer une invitation." }, 403);
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Requête invalide." }, 400); }
  const fullName = String(body.full_name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().toLowerCase();
  const position = String(body.position || "").trim().slice(0, 120);
  const permissions = Array.isArray(body.permissions)
    ? [...new Set(body.permissions.map(String))].filter((p) => allowedPermissions.has(p))
    : [];
  if (!fullName || !position || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !permissions.length) {
    return json({ error: "Renseignez le nom, l’adresse e-mail, la fonction et au moins un accès valide." }, 400);
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const redirectTo = controlUrl.replace(/\/$/, "") + "/?set-password=1";
  if (!redirectTo.startsWith("https://")) return json({ error: "URL de contrôle HTTPS non configurée." }, 503);

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: "invite",
    email,
    options: { redirectTo, data: { full_name: fullName, position } },
  });
  if (linkError || !linkData.user?.id || !linkData.properties?.action_link) {
    return json({ error: linkError?.message || "Impossible de préparer l’invitation." }, 400);
  }

  const { error: metadataError } = await admin.auth.admin.updateUserById(linkData.user.id, {
    app_metadata: {
      ...(linkData.user.app_metadata || {}),
      role: "ladaps_manager",
      permissions,
      full_name: fullName,
      position,
    },
  });
  if (metadataError) return json({ error: "Le compte a été préparé, mais ses autorisations n’ont pas pu être enregistrées." }, 500);

  const logoUrl = Deno.env.get("LADAPS_LOGO_URL") || "https://ladaps-rdc-public-pwvs.onrender.com/assets/logo-ladaps.webp";
  const orgName = Deno.env.get("LADAPS_ORG_NAME") || "LADAPS-RDC";
  const safeName = escapeHtml(fullName);
  const safePosition = escapeHtml(position);
  const actionLink = linkData.properties.action_link;
  const html = `<!doctype html><html lang="fr"><body style="margin:0;background:#f2f5f8;font-family:Arial,sans-serif;color:#17243e"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border-radius:16px;overflow:hidden"><tr><td style="background:#1b3162;padding:24px 32px"><img src="${logoUrl}" alt="${orgName}" height="48" style="display:block;max-width:190px;object-fit:contain"></td></tr><tr><td style="padding:42px 36px"><p style="margin:0 0 12px;color:#268d5d;font-size:12px;font-weight:bold;letter-spacing:2px">INVITATION OFFICIELLE</p><h1 style="margin:0 0 18px;font-size:28px;line-height:1.25;color:#1b3162">Vous êtes invité(e) à rejoindre notre équipe</h1><p style="font-size:16px;line-height:1.7">Bonjour ${safeName},</p><p style="font-size:15px;line-height:1.7">L’équipe ${orgName} vous invite à rejoindre son espace professionnel en qualité de <strong>${safePosition}</strong>.</p><p style="font-size:15px;line-height:1.7">Vos accès seront limités aux espaces qui vous ont été attribués. Pour activer votre compte et choisir votre mot de passe, utilisez le bouton ci-dessous.</p><p style="text-align:center;margin:32px 0"><a href="${actionLink}" style="display:inline-block;padding:15px 28px;border-radius:8px;background:#268d5d;color:#fff;text-decoration:none;font-weight:bold">Créer mon compte</a></p><p style="font-size:12px;line-height:1.6;color:#66738a">Si vous n’attendiez pas cette invitation, vous pouvez ignorer ce message.</p></td></tr><tr><td style="background:#1b3162;padding:22px 32px;color:#dce5f0;font-size:12px;line-height:1.7"><strong style="color:#fff">${orgName}</strong><br>S’entendre pour se soutenir<br><a href="https://ladapsrdc.org" style="color:#b9ddc6">ladapsrdc.org</a></td></tr></table></td></tr></table></body></html>`;
  const mailResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: fromEmail,
      to: [email],
      subject: `Invitation à rejoindre ${orgName}`,
      html,
      text: `Bonjour ${fullName}, vous êtes invité(e) à rejoindre ${orgName} en qualité de ${position}. Activez votre compte ici : ${actionLink}`,
    }),
  });
  if (!mailResponse.ok) {
    const detail = await mailResponse.text();
    console.error("Resend invitation error", detail);
    return json({ error: "Le compte est préparé, mais l’e-mail n’a pas pu être envoyé. Vérifiez le fournisseur d’e-mail avant de renvoyer l’invitation." }, 502);
  }

  return json({ success: true, message: "Invitation envoyée." });
});
