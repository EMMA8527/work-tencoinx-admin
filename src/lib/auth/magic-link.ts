import { INVITE_TTL_SECONDS, MAGIC_LINK_TTL_SECONDS, signMagicLinkToken } from "./jwt";
import { sendMail } from "./mailer";

/** Public URL of the dashboard; links in emails must point here, not at the internal API host. */
function baseUrl() {
  const url = process.env.ADMIN_BASE_URL;
  if (!url) throw new Error("ADMIN_BASE_URL must be set to build sign-in links");
  return url.replace(/\/$/, "");
}

export async function sendSignInLink(admin: { id: string; name: string; email: string }) {
  const token = await signMagicLinkToken(admin.id, MAGIC_LINK_TTL_SECONDS);
  const link = `${baseUrl()}/magic-link/${token}`;
  const minutes = MAGIC_LINK_TTL_SECONDS / 60;

  await sendMail({
    to: admin.email,
    subject: "Your TENCOINX admin sign-in link",
    text: `Hi ${admin.name},\n\nUse this link to sign in to the TENCOINX admin console. It expires in ${minutes} minutes and can only be used once.\n\n${link}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>Hi ${escapeHtml(admin.name)},</p><p>Use the button below to sign in to the TENCOINX admin console. It expires in ${minutes} minutes and can only be used once.</p><p><a href="${link}" style="display:inline-block;padding:10px 18px;background:#c9a45c;color:#111;border-radius:8px;text-decoration:none;font-weight:600">Sign in to TENCOINX Admin</a></p><p style="color:#666;font-size:12px">If you did not request this, you can ignore this email.</p>`,
  });
}

export async function sendInviteLink(
  admin: { id: string; name: string; email: string },
  invitedBy: string,
  roleName: string,
) {
  const token = await signMagicLinkToken(admin.id, INVITE_TTL_SECONDS);
  const link = `${baseUrl()}/magic-link/${token}`;
  const hours = INVITE_TTL_SECONDS / 3600;

  await sendMail({
    to: admin.email,
    subject: "You've been invited to the TENCOINX admin console",
    text: `Hi ${admin.name},\n\n${invitedBy} invited you to the TENCOINX admin console as ${roleName}. Use this link to accept the invite and sign in. It expires in ${hours} hours.\n\n${link}`,
    html: `<p>Hi ${escapeHtml(admin.name)},</p><p>${escapeHtml(invitedBy)} invited you to the TENCOINX admin console as <strong>${escapeHtml(roleName)}</strong>. Use the button below to accept the invite and sign in. It expires in ${hours} hours.</p><p><a href="${link}" style="display:inline-block;padding:10px 18px;background:#c9a45c;color:#111;border-radius:8px;text-decoration:none;font-weight:600">Accept invite</a></p>`,
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
