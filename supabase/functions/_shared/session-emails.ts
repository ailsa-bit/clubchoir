// Winter/Spring 2027 registration emails. Text is Ailsa's exact wording (Dec 18, 2026):
// do not mention the showcase, the first song, Easter Monday or the app here.
export type Lang = "en" | "fr";
export const SESSION_LABEL = "winter-spring-2027";
const SITE = "https://clubchoir.ca";
const LOGIN_URL = `${SITE}/login`;
const SIGNUP_URL = `${SITE}/login?signup=1`;
const LOGO = "https://vbbfpzszmtwhydhpgtgj.supabase.co/storage/v1/object/public/email-assets/club-choir-logo.png?v=1";

export const SESSION_LINES: Record<string, { en: string; fr: string; cityFr: string }> = {
  "Montreal": {
    en: "Mondays, February 8 – May 17, 2027 · Kensington Presbyterian Church, 6225 Ave. Godfrey, Montréal",
    fr: "Lundis, 8 février – 17 mai 2027 · Kensington Presbyterian Church, 6225, avenue Godfrey, Montréal",
    cityFr: "Montréal",
  },
  "Hudson": {
    en: "Tuesdays, February 16 – May 18, 2027 · Hudson Legion, 56 Beach Road, Hudson",
    fr: "Mardis, 16 février – 18 mai 2027 · Hudson Legion, 56 Beach Road, Hudson",
    cityFr: "Hudson",
  },
  "Saint-Hubert": {
    en: "Wednesdays, February 17 – May 19, 2027 · St-Gabriel Catholic Church, 5070 Rue Gilbert, Saint-Hubert",
    fr: "Mercredis, 17 février – 19 mai 2027 · St-Gabriel Catholic Church, 5070, rue Gilbert, Saint-Hubert",
    cityFr: "Saint-Hubert",
  },
  "Pointe-Claire": {
    en: "Thursdays, February 18 – May 20, 2027 · Valois United Church, 70 Av. Belmont, Pointe-Claire",
    fr: "Jeudis, 18 février – 20 mai 2027 · Valois United Church, 70, avenue Belmont, Pointe-Claire",
    cityFr: "Pointe-Claire",
  },
};

const esc = (s: string) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const link = (href: string) => `<a href="${href}" style="color:#f97316; text-decoration:underline;">${href}</a>`;
const mail = `<a href="mailto:ailsa@clubchoir.ca" style="color:#f97316;">ailsa@clubchoir.ca</a>`;
const P = `font-size:16px; line-height:1.6;`;

export interface EmailInput { firstName: string; location: string; isReturning: boolean; lang: Lang }
export interface BuiltEmail { subject: string; html: string }

function city(location: string, lang: Lang) {
  return lang === "fr" ? (SESSION_LINES[location]?.cityFr ?? location) : location;
}
function sessionLine(location: string, lang: Lang) {
  return SESSION_LINES[location]?.[lang] ?? location;
}
export function greeting({ firstName, isReturning, lang }: Pick<EmailInput, "firstName" | "isReturning" | "lang">) {
  return lang === "fr"
    ? (isReturning ? `Bon retour, ${firstName} !` : `Bienvenue à Club Choir, ${firstName} !`)
    : (isReturning ? `Welcome back, ${firstName}!` : `Welcome to Club Choir, ${firstName}!`);
}

function closing(lang: Lang) {
  return lang === "fr"
    ? `<p style="${P}">Aucune audition, aucune expérience requise, tout le monde est bienvenu, et nous sommes ravis de vous compter parmi nous.</p>
       <p style="${P}">Une question ? Envoyez-nous un courriel à ${mail}.</p>
       <p style="${P} margin-top:24px;">À très bientôt !<br/>— Ailsa et l'équipe Club Choir</p>`
    : `<p style="${P}">No auditions, no experience needed, and everyone is welcome — we're so glad you're singing with us.</p>
       <p style="${P}">Any questions? Send us an email at ${mail}.</p>
       <p style="${P} margin-top:24px;">See you soon!<br/>— Ailsa &amp; the Club Choir team</p>`;
}

function wrap(sections: string[]) {
  return `
<div style="font-family: 'Nunito', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #333;">
  <div style="text-align: center; margin-bottom: 24px;">
    <img src="${LOGO}" alt="Club Choir" width="120" style="display: inline-block;" />
  </div>
  ${sections.join(`<hr style="border:none; border-top:1px solid #eee; margin:32px 0;" />`)}
  <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0 16px;" />
  <p style="color: #999; font-size: 12px; text-align: center;"><a href="${SITE}" style="color:#999;">clubchoir.ca</a></p>
</div>`;
}

/** EMAIL 1 body — sent when someone registers. */
function registrationSection(i: EmailInput) {
  const fr = i.lang === "fr";
  const c = esc(city(i.location, i.lang));
  const intro = fr
    ? `Merci de votre inscription à la session hiver/printemps 2027 à <strong>${c}</strong> ! Voici tout ce qu'il faut savoir, et comment réserver votre place.`
    : `Thanks for registering for the Winter/Spring 2027 session in <strong>${c}</strong>! Here's everything you need to know, and how to lock in your spot.`;
  return `
  <h1 style="font-size: 24px; margin-bottom: 16px;">${esc(greeting(i))} 🎤</h1>
  <p style="${P}">${intro}</p>
  <div style="background: #fff5ec; border-left: 4px solid #f97316; border-radius: 8px; padding: 16px 20px; margin: 24px 0;">
    <h2 style="margin: 0 0 8px; font-size: 18px; color: #c2410c;">${fr ? "Détails de la session" : "Session details"}</h2>
    <p style="margin: 4px 0; font-size: 15px; line-height:1.6;">${esc(sessionLine(i.location, i.lang))}.</p>
    <p style="margin: 4px 0; font-size: 15px; line-height:1.6;">${fr ? "Une session de 14 semaines, de 19 h à 20 h 30." : "A 14-week session, 7:00 to 8:30 PM."}</p>
  </div>
  <h2 style="font-size: 18px; margin: 28px 0 8px;">${fr ? "Envoyez votre virement Interac de 280 $ — c'est ce qui réserve votre place." : "Send your $280 e-Transfer — this locks in your spot."}</h2>
  <div style="background: #f4f4f4; border-radius: 8px; padding: 16px 20px; margin: 8px 0 16px;">
    <p style="margin: 4px 0; font-size: 15px;"><strong>${fr ? "Envoyer à :" : "Send to:"}</strong> ailsa@clubchoir.ca</p>
    <p style="margin: 4px 0; font-size: 15px;"><strong>${fr ? "Montant :" : "Amount:"}</strong> ${fr ? "280,00 $ CA" : "$280.00 CAD"}</p>
    <p style="margin: 4px 0; font-size: 15px;"><strong>${fr ? "Question de sécurité :" : "Security question:"}</strong> ${fr ? "Quel est le nom de la chorale ?" : "What is the choir name?"}</p>
    <p style="margin: 4px 0; font-size: 15px;"><strong>${fr ? "Réponse :" : "Answer:"}</strong> clubchoir <em>${fr ? "(en un mot, tout en minuscules)" : "(one word, all lowercase)"}</em></p>
  </div>
  <div style="background: #fef3c7; border-radius: 8px; padding: 16px 20px; margin: 16px 0 24px;">
    <p style="margin: 0; font-size: 15px; line-height: 1.6;">${fr
      ? "Votre place est confirmée dès que nous avons reçu votre paiement, et c'est à ce moment-là que nous vous enverrons les instructions pour créer votre profil Club Choir ou vous y connecter."
      : "Your spot is confirmed once we've received your payment, and that's when we'll send you further instructions on how to create or log in to your choir profile."}</p>
  </div>
  ${closing(i.lang)}`;
}

/** EMAIL 2 body — sent once payment is received. */
function paymentSection(i: EmailInput) {
  const fr = i.lang === "fr";
  const c = esc(city(i.location, i.lang));
  const line = sessionLine(i.location, i.lang);
  const intro = fr
    ? `Nous avons reçu votre paiement de 280 $ — votre place à <strong>${c}</strong> est confirmée. Bienvenue officiellement à la session hiver/printemps 2027 !`
    : `We've received your $280 payment — your spot in <strong>${c}</strong> is confirmed. Welcome officially to the Winter/Spring 2027 session!`;
  const session = fr
    ? `<strong>Votre session :</strong> ${esc(lowerFirst(line))} — une session de 14 semaines, de 19 h à 20 h 30.`
    : `<strong>Your session:</strong> ${esc(line)} — a 14-week session, 7:00 to 8:30 PM.`;
  const setup = fr
    ? `<strong>Voici comment vous préparer :</strong> si vous avez déjà un profil Club Choir, connectez-vous simplement avec les mêmes identifiants (${link(LOGIN_URL)}). Si vous n'en avez pas encore, veuillez en créer un (${link(SIGNUP_URL)}) afin que nous puissions vous tenir au courant des dernières informations.`
    : `<strong>Here's how to get set up:</strong> if you already have a Club Choir profile, just sign in with the same login (${link(LOGIN_URL)}). If you don't have one yet, please create one (${link(SIGNUP_URL)}) so we can keep you up to date with the latest information.`;
  const after = fr
    ? "Une fois que vous êtes connecté(e), vous trouverez la liste complète des chansons et toutes les dates dans la section My Choir sur le site web."
    : "Once you're signed in, you'll find the full song list and all the dates in the My Choir section on the website.";
  return `
  <h1 style="font-size: 24px; margin-bottom: 16px;">${esc(greeting(i))} 🎤</h1>
  <p style="${P}">${intro}</p>
  <div style="background: #fff5ec; border-left: 4px solid #f97316; border-radius: 8px; padding: 16px 20px; margin: 24px 0;">
    <p style="margin: 0; font-size: 15px; line-height: 1.6;">${session}</p>
  </div>
  <div style="background: #f4f4f4; border-radius: 8px; padding: 16px 20px; margin: 16px 0 24px;">
    <p style="margin: 0; font-size: 15px; line-height: 1.6;">${setup}</p>
  </div>
  <p style="${P}">${after}</p>
  ${closing(i.lang)}`;
}

/** EMAIL 1 — registration received, in the registrant's language. */
export function buildRegistrationEmail(i: EmailInput): BuiltEmail {
  return {
    subject: i.lang === "fr"
      ? `🎶 Inscription reçue — ${city(i.location, "fr")} (Hiver/Printemps 2027)`
      : `🎶 Registration received — ${i.location} (Winter/Spring 2027)`,
    html: wrap([registrationSection(i)]),
  };
}

/**
 * EMAIL 2 — payment received. `lang` null means the registration predates the stored
 * language, so the email carries the English text followed by the French text.
 */
export function buildPaymentReceivedEmail(i: Omit<EmailInput, "lang"> & { lang: Lang | null }): BuiltEmail {
  const en = `🎶 Payment received — ${i.location} (Winter/Spring 2027)`;
  const fr = `🎶 Paiement reçu — ${city(i.location, "fr")} (Hiver/Printemps 2027)`;
  if (i.lang) return { subject: i.lang === "fr" ? fr : en, html: wrap([paymentSection({ ...i, lang: i.lang })]) };
  return {
    subject: `🎶 Payment received / Paiement reçu — ${i.location} (Winter/Spring 2027)`,
    html: wrap([paymentSection({ ...i, lang: "en" }), paymentSection({ ...i, lang: "fr" })]),
  };
}
