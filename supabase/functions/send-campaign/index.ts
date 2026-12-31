import { OUTREACH_KEYS, OUTREACH_DRAFTS, isOutreach, outreachAudiences, montrealPlacesTaken, renderOutreach, type OutreachSegment } from './winter-outreach.ts';
import { HUDSON_NEW_YEAR_SEGMENT, HUDSON_NEW_YEAR_KEY, renderHudsonNewYearCampaign } from './hudson-new-year.ts';
import { FALL_VIDEO_KEYS, fallVideoLocation, showcaseAudience, renderShowcaseCampaign, type FallVideoSegment } from "./fall-showcase.ts";
import { EARLY_KEYS, earlyLocation, earlyRecipients, creditRecipients, renderCreditWelcome, renderEarlyWelcome } from "./early-registration.ts";
import { SHOWCASE_SEGMENT, SHOWCASE_CAMPAIGN_KEY, INVITATION_SESSION, invitationsForLocation, type EmailInvitation } from "./showcase-invitations.ts";
import { emailButton } from "../_shared/email-button.ts";
import { unsubscribeUrls as buildUnsubscribeUrls, unsubscribeHeaders } from "../_shared/unsubscribe.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SITE_URL = "https://clubchoir.ca";
const CONTACT = "ailsa@clubchoir.ca";
const TEST_RECIPIENT = "ailsa@clubchoir.ca";
const GARY_WHITE_EMAIL = "garwhite@hotmail.com";

type Segment = OutreachSegment | typeof HUDSON_NEW_YEAR_SEGMENT | FallVideoSegment | "early-credit-rachel" | "early-welcome-montreal" | "early-welcome-hudson" | "early-welcome-saint-hubert" | "early-welcome-pointe-claire" | "fall-paid" | "fall-unpaid" | "fall-considering" | "hudson-open-house" | "fall-unpaid-reminder" | "fall-considering-reminder" | "hudson-open-house-reminder" | "hudson-open-house-thanks" | "binder-count-unpaid" | "binder-count-considering" | "resources-week3-paid" | "welcome-new-paid" | "welcome-late-paid" | "choir-tonight" | "showcase-invitations" | "early-reg-showcase" | "showcase-week-montreal" | "showcase-week-hudson" | "showcase-week-saint-hubert" | "showcase-week-pointe-claire";

const CAMPAIGN_KEYS: Record<Segment, string> = {
  ...OUTREACH_KEYS,
  [HUDSON_NEW_YEAR_SEGMENT]: HUDSON_NEW_YEAR_KEY,
  ...EARLY_KEYS,
  ...FALL_VIDEO_KEYS,
  "showcase-invitations": SHOWCASE_CAMPAIGN_KEY,
  "fall-paid": "fall-2026-confirmed-v1",
  "fall-unpaid": "fall-2026-payment-outstanding-v1",
  "fall-considering": "fall-2026-still-considering-v1",
  "hudson-open-house": "hudson-open-house-aug18-v1",
  "fall-unpaid-reminder": "fall-2026-payment-outstanding-v2",
  "fall-considering-reminder": "fall-2026-still-considering-v2",
  "hudson-open-house-reminder": "hudson-open-house-aug18-reminder-v1",
  "hudson-open-house-thanks": "hudson-open-house-aug18-thanks-v1",
  "binder-count-unpaid": "fall-2026-binder-count-unpaid-v1",
  "binder-count-considering": "fall-2026-binder-count-considering-v1",
  
  "resources-week3-paid": "fall-2026-resources-week13-paid-v1",
  "welcome-new-paid": "fall-2026-welcome-new-paid-v1",
  "welcome-late-paid": "fall-2026-welcome-late-paid-v1",
  "choir-tonight": "fall-2026-choir-tonight-week11-v1",
  "early-reg-showcase": "winter-2027-early-reg-showcase-invite-v1",
  "showcase-week-montreal": "fall-2026-showcase-week-montreal-v1",
  "showcase-week-hudson": "fall-2026-showcase-week-hudson-v1",
  "showcase-week-saint-hubert": "fall-2026-showcase-week-saint-hubert-v1",
  "showcase-week-pointe-claire": "fall-2026-showcase-week-pointe-claire-v1",
};

// Showcase Week: one campaign per location, each only for that location's paid members.
const SHOWCASE_WEEK_LOCATION: Partial<Record<Segment, string>> = {
  "showcase-week-montreal": "Montreal",
  "showcase-week-hudson": "Hudson",
  "showcase-week-saint-hubert": "Saint-Hubert",
  "showcase-week-pointe-claire": "Pointe-Claire",
};

// Aug 18, 2026 Hudson Open House
const HUDSON_RSVP_URL = `${SITE_URL}/hudson-open-house`;
const HUDSON_CUTOFF = new Date("2026-08-08T00:00:00-04:00").getTime();
const AUG18_CAMPAIGN = "hudson_open_house_aug18";

function isAug18Rsvp(r: any): boolean {
  const campaign = `${r.utm_campaign || ""} ${r.source_campaign || ""}`.toLowerCase();
  if (campaign.includes(AUG18_CAMPAIGN)) return true;
  const afterCutoff = +new Date(r.created_at || 0) >= HUDSON_CUTOFF;
  const landing = String(r.landing_page || "").toLowerCase();
  if ((landing.includes("/hudson-open-house") || landing.includes("/fr/hudson-open-house")) && afterCutoff) return true;
  return normLocation(r.location) === "Hudson" && afterCutoff;
}

interface Recipient {
  email: string;
  first_name: string;
  last_name: string;
  location: string;
  newsletter?: boolean;
}

interface RecipientManifestItem extends Recipient {
  subject: string;
}

interface RecipientIssue {
  email: string;
  problems: string[];
}

// ---------- location schedule ----------

interface LocInfo {
  city: string;
  dayEn: string; dayFr: string;
  time: string;
  datesEn: string; datesFr: string;
  startEn: string; startFr: string;
  venue: string; address: string;
}

const LOCATIONS: Record<string, LocInfo> = {
  "Montreal": {
    city: "Montreal", dayEn: "Mondays", dayFr: "Lundis", time: "7:00–8:30 PM",
    datesEn: "Sept 7 – Dec 7, 2026", datesFr: "7 sept. – 7 déc. 2026",
    startEn: "Monday, September 7", startFr: "lundi 7 septembre",
    venue: "Paroisse Notre-Dame-De-Grâce", address: "5333 avenue Notre-Dame-De-Grâce (corner Décarie), Montréal",
  },
  "Hudson": {
    city: "Hudson", dayEn: "Tuesdays", dayFr: "Mardis", time: "7:00–8:30 PM",
    datesEn: "Sept 8 – Dec 8, 2026", datesFr: "8 sept. – 8 déc. 2026",
    startEn: "Tuesday, September 8", startFr: "mardi 8 septembre",
    venue: "The Hudson Legion", address: "57 Beach Road, Hudson",
  },
  "Saint-Hubert": {
    city: "Saint-Hubert", dayEn: "Wednesdays", dayFr: "Mercredis", time: "7:00–8:30 PM",
    datesEn: "Sept 9 – Dec 9, 2026", datesFr: "9 sept. – 9 déc. 2026",
    startEn: "Wednesday, September 9", startFr: "mercredi 9 septembre",
    venue: "St-Gabriel Catholic Church", address: "5070 Rue Gilbert, Saint-Hubert",
  },
  "Pointe-Claire": {
    city: "Pointe-Claire", dayEn: "Thursdays", dayFr: "Jeudis", time: "7:00–8:30 PM",
    datesEn: "Sept 10 – Dec 10, 2026", datesFr: "10 sept. – 10 déc. 2026",
    startEn: "Thursday, September 10", startFr: "jeudi 10 septembre",
    venue: "Valois United Church", address: "70 Av. Belmont, Pointe-Claire",
  },
};

const LOCATION_KEYS = Object.keys(LOCATIONS);

function normLocation(raw: any): string {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "";
  if (s.startsWith("mont")) return "Montreal";
  if (s.startsWith("hud")) return "Hudson";
  if (s.includes("hubert")) return "Saint-Hubert";
  if (s.includes("pointe")) return "Pointe-Claire";
  return "";
}

function esc(s: string): string {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

// ---------- shared layout ----------

const P = `margin:0 0 14px;color:#111;font-size:15px;line-height:1.65;`;
const BTN = (href: string, label: string) => `
  <div style="text-align:center;margin:22px 0;">
    ${emailButton(href, label, "#f472b6", "center")}
  </div>`;

const PAYMENT_BOX_EN = `
  <div style="background:#fff5ec;border-left:4px solid #f97316;border-radius:10px;padding:14px 18px;margin:18px 0;">
    <div style="font-weight:700;color:#9a3412;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">Interac e-Transfer details</div>
    <p style="margin:3px 0;font-size:15px;color:#7c2d12;"><strong>Send to:</strong> ${CONTACT}</p>
    <p style="margin:3px 0;font-size:15px;color:#7c2d12;"><strong>Amount:</strong> $280.00 CAD (full 14-week session)</p>
    <p style="margin:3px 0;font-size:15px;color:#7c2d12;"><strong>Security question:</strong> What is the name of the choir?</p>
    <p style="margin:3px 0;font-size:15px;color:#7c2d12;"><strong>Answer:</strong> clubchoir <em>(one word, all lowercase)</em></p>
  </div>`;

const PAYMENT_BOX_FR = `
  <div style="background:#fff5ec;border-left:4px solid #f97316;border-radius:10px;padding:14px 18px;margin:18px 0;">
    <div style="font-weight:700;color:#9a3412;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">Détails du virement Interac</div>
    <p style="margin:3px 0;font-size:15px;color:#7c2d12;"><strong>Envoyer à :</strong> ${CONTACT}</p>
    <p style="margin:3px 0;font-size:15px;color:#7c2d12;"><strong>Montant :</strong> 280,00 $ CAD (session complète de 14 semaines)</p>
    <p style="margin:3px 0;font-size:15px;color:#7c2d12;"><strong>Question de sécurité :</strong> What is the name of the choir? <em>(en anglais)</em></p>
    <p style="margin:3px 0;font-size:15px;color:#7c2d12;"><strong>Réponse :</strong> clubchoir <em>(un seul mot, en minuscules)</em></p>
  </div>`;

function detailsBox(r: Recipient, lang: "en" | "fr"): string {
  const loc = LOCATIONS[r.location];
  const name = esc([r.first_name, r.last_name].filter(Boolean).join(" ")) || "—";
  const row = (label: string, value: string) =>
    `<p style="margin:3px 0;font-size:15px;color:#0f3d2e;"><strong>${label}</strong> ${value}</p>`;
  const title = lang === "en" ? "Your details — please check them over" : "Vos informations — merci de les vérifier";
  const rows = lang === "en"
    ? [
        row("Name:", name),
        row("Email:", esc(r.email)),
        row("Location:", loc ? `${esc(loc.city)} — ${esc(loc.venue)}, ${esc(loc.address)}` : "not on file"),
        loc ? row("Rehearsals:", `${loc.dayEn}, ${loc.time}`) : "",
        loc ? row("Session:", `${loc.datesEn} (14 weeks)`) : "",
        loc ? row("First rehearsal:", loc.startEn) : "",
      ].join("")
    : [
        row("Nom :", name),
        row("Courriel :", esc(r.email)),
        row("Lieu :", loc ? `${esc(loc.city)} — ${esc(loc.venue)}, ${esc(loc.address)}` : "non inscrit à votre dossier"),
        loc ? row("Répétitions :", `${loc.dayFr}, ${loc.time}`) : "",
        loc ? row("Session :", `${loc.datesFr} (14 semaines)`) : "",
        loc ? row("Première répétition :", loc.startFr) : "",
      ].join("");
  const note = lang === "en"
    ? `If anything above is incorrect or incomplete, simply reply to this email or write to <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a> and I'll update it right away.`
    : `Si une information ci-dessus est inexacte ou incomplète, répondez simplement à ce courriel ou écrivez-moi à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a> et je la corrigerai sans tarder.`;
  return `
  <div style="background:#ecfdf5;border-left:4px solid #10b981;border-radius:10px;padding:14px 18px;margin:18px 0;">
    <div style="font-weight:700;color:#065f46;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">${title}</div>
    ${rows}
    <p style="margin:10px 0 0;font-size:14px;color:#065f46;line-height:1.6;">${note}</p>
  </div>`;
}

function firstRehearsalEn(r: Recipient): string {
  const loc = LOCATIONS[r.location];
  return loc ? `on <strong>${loc.startEn}</strong>` : `in <strong>early September</strong>`;
}
function firstRehearsalFr(r: Recipient): string {
  const loc = LOCATIONS[r.location];
  return loc ? `le <strong>${loc.startFr}</strong>` : `au <strong>début septembre</strong>`;
}

function wrap(inner: string, preheader: string): string {
  return `
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
  <div style="font-family:Nunito,Arial,sans-serif;max-width:620px;margin:0 auto;padding:28px 24px;color:#111;background:#ffffff;">
    <div style="text-align:center;margin-bottom:24px;">
      <h1 style="margin:0;color:#f472b6;font-family:Quicksand,Arial,sans-serif;font-size:26px;">Club Choir</h1>
    </div>
    ${inner}
    <hr style="border:none;border-top:1px solid #eee;margin:28px 0 12px;"/>
    <p style="color:#999;font-size:11px;text-align:center;line-height:1.6;">
      You're receiving this because you're part of the Club Choir community.<br/>
      Vous recevez ce courriel parce que vous faites partie de la communauté Club Choir.<br/>
      <a href="mailto:${CONTACT}" style="color:#999;">${CONTACT}</a> · <a href="${SITE_URL}" style="color:#999;">clubchoir.ca</a>
    </p>
  </div>`;
}

const SIGN = `<p style="${P}">Tra-la-la,<br/>Ailsa<br/><span style="color:#777;font-size:14px;">Club Choir</span></p>`;
const DIVIDER = `<hr style="border:none;border-top:1px solid #eee;margin:30px 0;"/>`;

const greetEn = (r: Recipient) => `<p style="${P}">Hi ${esc(r.first_name) || "there"},</p>`;
const greetFr = (r: Recipient) => `<p style="${P}">Bonjour${r.first_name ? " " + esc(r.first_name) : ""},</p>`;

// ---------- templates ----------

function renderPaid(r: Recipient) {
  const loc = LOCATIONS[r.location];
  const inner = `
    ${greetEn(r)}
    <p style="${P}">I hope you had a chance to stop by one of our open houses this week. It was wonderful to meet new members and reconnect with so many familiar faces. If you weren't able to join us, we'll have plenty of time to catch up this fall!</p>
    <p style="${P}">I'm happy to confirm that <strong>you are registered for the upcoming Club Choir season</strong> — your spot is saved and we're looking forward to singing with you.</p>
    ${detailsBox(r, "en")}
    <p style="${P}">You can sign in at clubchoir.ca to see the schedule and the songs we'll be learning. If you haven't created your account yet, use <strong>this same email address</strong> when you sign up and everything will be linked automatically.</p>
    ${BTN(`${SITE_URL}/login`, "Sign in & view the schedule")}
    <p style="${P}">If you have any trouble creating your account, signing in, or accessing the schedule, please let me know. I'll be happy to walk you through it.</p>
    <p style="${P}">Our first rehearsal is ${firstRehearsalEn(r)}! I'm so pleased to welcome you—or welcome you back—to the Club Choir family. It's because of members like you that I get to do what I love, and Club Choir truly wouldn't exist without you.</p>
    <p style="${P}">I can't wait to sing with you this fall!</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">J'espère que vous avez eu l'occasion de passer à l'une de nos journées portes ouvertes cette semaine. Ce fut un réel plaisir de rencontrer de nouveaux membres et de revoir autant de visages familiers. Si vous n'avez pas pu vous joindre à nous, nous aurons tout le temps de nous retrouver cet automne!</p>
    <p style="${P}">Je suis heureuse de vous confirmer <strong>votre inscription à la prochaine saison de Club Choir</strong> — votre place est réservée et nous avons hâte de chanter avec vous.</p>
    ${detailsBox(r, "fr")}
    <p style="${P}">Vous pouvez vous connecter à clubchoir.ca pour consulter l'horaire et les chansons que nous apprendrons. Si vous n'avez pas encore créé votre compte, utilisez <strong>cette même adresse courriel</strong> lors de l'inscription et tout sera relié automatiquement.</p>
    ${BTN(`${SITE_URL}/login`, "Se connecter et voir l'horaire")}
    <p style="${P}">Si vous éprouvez des difficultés à créer votre compte, à vous connecter ou à consulter l'horaire, n'hésitez pas à communiquer avec moi. Il me fera plaisir de vous guider.</p>
    <p style="${P}">Notre première répétition aura lieu ${firstRehearsalFr(r)}! Je suis ravie de vous accueillir—ou de vous retrouver—dans la grande famille de Club Choir. C'est grâce à des membres comme vous que j'ai la chance de faire ce que j'aime, et Club Choir n'existerait tout simplement pas sans vous.</p>
    <p style="${P}">J'ai très hâte de chanter avec vous cet automne!</p>
    ${SIGN}`;
  const where = loc ? ` — ${loc.city}, ${loc.dayEn}` : "";
  return {
    subject: `You're registered for the fall season${where ? ` (${loc!.city})` : ""} 🎶 / Votre inscription pour l'automne`,
    html: wrap(inner, `You're registered for the upcoming season${where}. Please check your details.`),
  };
}

function renderUnpaid(r: Recipient) {
  const loc = LOCATIONS[r.location];
  const inner = `
    ${greetEn(r)}
    <p style="${P}">I hope you had a chance to stop by one of our open houses this week. It was wonderful to meet new members and reconnect with so many familiar faces. If you weren't able to join us, I hope we'll have the opportunity to see each other this fall!</p>
    <p style="${P}">I'm happy to see that you've registered for the upcoming Club Choir season. There's just one step remaining: your payment.</p>
    ${detailsBox(r, "en")}
    ${PAYMENT_BOX_EN}
    <p style="${P}"><em>If you've already sent your payment, thank you — please disregard this reminder, and let me know if it hasn't been credited.</em></p>
    <p style="${P}">With our first rehearsal ${firstRehearsalEn(r)}, I encourage you to complete your payment soon. Once it arrives, I'll finalize your registration and activate your access to the choir schedule and everything you'll need for the season.</p>
    ${BTN(`${SITE_URL}/fall-registration`, "View registration & payment info")}
    <p style="${P}">If you have any questions about the payment or registration process, please let me know. I'm always happy to help.</p>
    <p style="${P}">I'm so pleased to welcome you—or welcome you back—to the Club Choir family. It's because of members like you that I get to do what I love, and Club Choir truly wouldn't exist without you.</p>
    <p style="${P}">I look forward to singing with you this fall!</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">J'espère que vous avez eu l'occasion de passer à l'une de nos journées portes ouvertes cette semaine. Ce fut un réel plaisir de rencontrer de nouveaux membres et de revoir autant de visages familiers. Si vous n'avez pas pu vous joindre à nous, j'espère que nous aurons l'occasion de nous retrouver cet automne!</p>
    <p style="${P}">Je suis heureuse de voir que vous vous êtes inscrit(e) à la prochaine saison de Club Choir. Il ne reste qu'une seule étape : votre paiement.</p>
    ${detailsBox(r, "fr")}
    ${PAYMENT_BOX_FR}
    <p style="${P}"><em>Si vous avez déjà envoyé votre paiement, merci beaucoup — ne tenez pas compte de ce rappel, et faites-moi signe s'il n'a pas été enregistré.</em></p>
    <p style="${P}">Puisque notre première répétition aura lieu ${firstRehearsalFr(r)}, je vous encourage à effectuer votre paiement prochainement. Dès sa réception, je finaliserai votre inscription et activerai votre accès à l'horaire de la chorale ainsi qu'à tout ce dont vous aurez besoin pour la saison.</p>
    ${BTN(`${SITE_URL}/fall-registration`, "Voir les détails d'inscription et de paiement")}
    <p style="${P}">Si vous avez des questions concernant le paiement ou le processus d'inscription, n'hésitez pas à communiquer avec moi. Il me fera plaisir de vous aider.</p>
    <p style="${P}">Je suis ravie de vous accueillir—ou de vous retrouver—dans la grande famille de Club Choir. C'est grâce à des membres comme vous que j'ai la chance de faire ce que j'aime, et Club Choir n'existerait tout simplement pas sans vous.</p>
    <p style="${P}">Au plaisir de chanter avec vous cet automne!</p>
    ${SIGN}`;
  return {
    subject: `One step left to confirm your fall spot${loc ? ` (${loc.city})` : ""} / Une dernière étape pour confirmer votre place`,
    html: wrap(inner, "Your registration is in — payment is the last step. Please check your details."),
  };
}

function renderConsidering(r: Recipient) {
  const loc = LOCATIONS[r.location];
  const scheduleEn = loc
    ? `<p style="${P}">Here's what your season would look like in <strong>${esc(loc.city)}</strong>: ${loc.dayEn} from ${loc.time} at ${esc(loc.venue)} (${esc(loc.address)}), ${loc.datesEn} — 14 weeks for <strong>$280</strong>, ending with a fun community showcase.</p>`
    : `<p style="${P}">Our fall session runs for 14 weeks from early September to early December, one evening a week from 7:00–8:30 PM, for <strong>$280</strong> — and we sing in Montreal, Hudson, Saint-Hubert and Pointe-Claire.</p>`;
  const scheduleFr = loc
    ? `<p style="${P}">Voici à quoi ressemblerait votre saison à <strong>${esc(loc.city)}</strong> : les ${loc.dayFr.toLowerCase()} de ${loc.time} à ${esc(loc.venue)} (${esc(loc.address)}), du ${loc.datesFr} — 14 semaines pour <strong>280 $</strong>, avec un spectacle communautaire en clôture.</p>`
    : `<p style="${P}">Notre session d'automne dure 14 semaines, du début septembre au début décembre, un soir par semaine de 19 h à 20 h 30, pour <strong>280 $</strong> — à Montréal, Hudson, Saint-Hubert et Pointe-Claire.</p>`;
  const inner = `
    ${greetEn(r)}
    <p style="${P}">I hope you had a chance to stop by one of our open houses this week. It was wonderful to meet new members and reconnect with so many familiar faces. If you weren't able to join us, I hope we'll have the opportunity to see each other this fall!</p>
    <p style="${P}">If you're still thinking about joining Club Choir, I encourage you to register. Our first rehearsal is ${firstRehearsalEn(r)}, and we would be delighted to welcome you to the Club Choir family.</p>
    ${scheduleEn}
    ${BTN(`${SITE_URL}/fall-registration`, "Register for the fall session")}
    <p style="${P}">You may still have questions before making your decision, and that's completely understandable. I'm available to answer anything you'd like to know about registration, fees, rehearsals, the choir, or what to expect during the season — just write to <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>. And if the location above isn't the right one for you, let me know and I'll point you to the group nearest you.</p>
    <p style="${P}">If you decide to join us, registering soon will give us time to make sure everything is in place for you before our first rehearsal.</p>
    <p style="${P}">Club Choir wouldn't exist without the wonderful people who share their voices and enthusiasm with us. I hope you'll be one of them this fall!</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">J'espère que vous avez eu l'occasion de passer à l'une de nos journées portes ouvertes cette semaine. Ce fut un réel plaisir de rencontrer de nouveaux membres et de revoir autant de visages familiers. Si vous n'avez pas pu vous joindre à nous, j'espère que nous aurons l'occasion de nous retrouver cet automne!</p>
    <p style="${P}">Si vous songez encore à vous joindre à Club Choir, je vous encourage à vous inscrire. Notre première répétition aura lieu ${firstRehearsalFr(r)}, et nous serions ravis de vous accueillir dans la grande famille de Club Choir.</p>
    ${scheduleFr}
    ${BTN(`${SITE_URL}/fall-registration`, "S'inscrire à la session d'automne")}
    <p style="${P}">Il est tout à fait normal d'avoir encore quelques questions avant de prendre votre décision. Je suis disponible pour répondre à toutes vos questions concernant l'inscription, les frais, les répétitions, la chorale ou le déroulement de la saison — écrivez-moi à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>. Et si le lieu indiqué ci-dessus ne vous convient pas, dites-le-moi et je vous orienterai vers le groupe le plus près de chez vous.</p>
    <p style="${P}">Si vous décidez de vous joindre à nous, je vous invite à vous inscrire prochainement afin que nous ayons suffisamment de temps pour nous assurer que tout est en place avant notre première répétition.</p>
    <p style="${P}">Club Choir n'existerait pas sans toutes les merveilleuses personnes qui partagent avec nous leur voix et leur enthousiasme. J'espère que vous en ferez partie cet automne!</p>
    ${SIGN}`;
  return {
    subject: `Still thinking about joining us this fall?${loc ? ` (${loc.city})` : ""} / Vous songez à vous joindre à nous?`,
    html: wrap(inner, "14 weeks of singing starts in September — here are the details."),
  };
}

// ---------- reminder (v2) templates — shorter, urgent, fresh subject lines ----------

function renderUnpaidReminder(r: Recipient) {
  const loc = LOCATIONS[r.location];
  const locNameEn = loc ? esc(loc.city) : "";
  const locNameFr = loc ? esc(loc.city) : "";
  const inner = `
    ${greetEn(r)}
    <p style="${P}">Just a quick follow-up: your registration for the ${locNameEn ? `${locNameEn} ` : ""}fall season is in and your spot is reserved — the only thing left is your payment so I can finalize everything.</p>
    ${PAYMENT_BOX_EN}
    <p style="${P}">Our first rehearsal is ${firstRehearsalEn(r)}, so there's still time — but I'd love to have you fully confirmed before then.</p>
    <p style="${P}"><em>Already sent your payment? Thank you! Please disregard this note — if it hasn't shown up yet, just drop me a line and I'll track it down.</em></p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">Petit suivi : votre inscription à la session d'automne${locNameFr ? ` de ${locNameFr}` : ""} est enregistrée et votre place est réservée — il ne reste que le paiement pour que je puisse tout finaliser.</p>
    ${PAYMENT_BOX_FR}
    <p style="${P}">Notre première répétition aura lieu ${firstRehearsalFr(r)} — il reste donc encore un peu de temps, mais j'aimerais beaucoup que tout soit confirmé d'ici là.</p>
    <p style="${P}"><em>Vous avez déjà envoyé votre paiement? Merci! Veuillez ne pas tenir compte de ce message — s'il n'est pas encore enregistré, écrivez-moi et je le retrouverai.</em></p>
    ${SIGN}`;
  return {
    subject: `Your fall spot is reserved — one step left${loc ? ` (${loc.city})` : ""} / Votre place est réservée — une dernière étape`,
    html: wrap(inner, "Just your payment left to confirm your spot — here are the Interac details."),
  };
}

function renderConsideringReminder(r: Recipient) {
  const loc = LOCATIONS[r.location];
  const scheduleEn = loc
    ? `<p style="${P}">Here's what your fall would look like in <strong>${esc(loc.city)}</strong>: ${loc.dayEn} from ${loc.time} at ${esc(loc.venue)} (${esc(loc.address)}), ${loc.datesEn} — 14 weeks for <strong>$280</strong>, ending with a showcase for friends and family.</p>`
    : `<p style="${P}">Our fall session runs 14 weeks from early September to early December, one evening a week (7:00–8:30 PM) for <strong>$280</strong> — in Montreal, Hudson, Saint-Hubert and Pointe-Claire.</p>`;
  const scheduleFr = loc
    ? `<p style="${P}">Voici à quoi ressemblerait votre automne à <strong>${esc(loc.city)}</strong> : les ${loc.dayFr.toLowerCase()} de ${loc.time} à ${esc(loc.venue)} (${esc(loc.address)}), du ${loc.datesFr} — 14 semaines pour <strong>280 $</strong>, avec un spectacle pour vos proches et vos ami(e)s en clôture.</p>`
    : `<p style="${P}">Notre session d'automne dure 14 semaines, du début septembre au début décembre, un soir par semaine (19 h–20 h 30) pour <strong>280 $</strong> — à Montréal, Hudson, Saint-Hubert et Pointe-Claire.</p>`;
  const inner = `
    ${greetEn(r)}
    <p style="${P}">September is quickly approaching; there's still time to join us this fall.</p>
    ${scheduleEn}
    ${BTN(`${SITE_URL}/fall-registration`, "Register here")}
    <p style="${P}">We would love to have you with us this fall — I hope you'll take the leap and come sing!</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">Le mois de septembre approche à grands pas; il est encore temps de vous joindre à nous cet automne.</p>
    ${scheduleFr}
    ${BTN(`${SITE_URL}/fall-registration`, "S'inscrire ici")}
    <p style="${P}">Nous serions ravis de vous compter parmi nous cet automne — j'espère que vous ferez le saut et viendrez chanter !</p>
    ${SIGN}`;
  return {
    subject: `There's still time to join us this fall${loc ? ` (${loc.city})` : ""} / Il est encore temps de vous joindre à nous`,
    html: wrap(inner, "September is almost here — register and save your spot for the fall session."),
  };
}

function renderHudsonOpenHouse(_r: Recipient) {
  const inner = `
    <p style="${P}">Hello everyone,</p>
    <p style="${P}">First of all, a heartfelt <strong>thank you</strong> to everyone who has already signed up for the new session. This is going to be such a fun fall in Hudson — I can hardly wait to get started.</p>
    <p style="${P}">Because so many of you asked, we've decided to hold a <strong>second open house</strong>:</p>
    <div style="background:#ecfdf5;border-left:4px solid #10b981;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;"><strong>Tuesday, August 18, 2026</strong></p>
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;">7:30 PM</p>
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;">The Hudson Legion — 57 Beach Road, Hudson</p>
    </div>
    <p style="${P}">If you're still undecided, or you simply didn't have the chance to come to the first open house, please come and sing with us for an evening. No auditions, no music reading, no pressure — just a room full of people having a wonderful time.</p>
    ${BTN(HUDSON_RSVP_URL, "Save my spot for August 18")}
    <p style="${P}">We would truly love the opportunity to meet as many of you as possible before our first night together. Bring a friend if you'd like!</p>
    <p style="${P}">Any questions at all, just write to <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>.</p>
    ${SIGN}
    ${DIVIDER}
    <p style="${P}">Bonjour à tous et à toutes,</p>
    <p style="${P}">Tout d'abord, un immense <strong>merci</strong> à toutes les personnes qui se sont déjà inscrites à la nouvelle session. Cet automne à Hudson s'annonce vraiment amusant — j'ai bien hâte de commencer!</p>
    <p style="${P}">Comme plusieurs d'entre vous l'ont demandé, nous avons décidé d'organiser une <strong>deuxième journée portes ouvertes</strong> :</p>
    <div style="background:#ecfdf5;border-left:4px solid #10b981;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;"><strong>Mardi 18 août 2026</strong></p>
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;">19 h 30</p>
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;">La Légion de Hudson — 57 Beach Road, Hudson</p>
    </div>
    <p style="${P}">Si vous hésitez encore, ou si vous n'avez pas eu la chance de venir à la première soirée, venez chanter avec nous le temps d'une soirée. Sans audition, sans lecture de musique et sans pression — simplement une salle remplie de gens qui s'amusent.</p>
    ${BTN(HUDSON_RSVP_URL, "Réserver ma place pour le 18 août")}
    <p style="${P}">Nous aimerions vraiment avoir l'occasion de rencontrer le plus grand nombre d'entre vous avant notre première soirée. N'hésitez pas à venir accompagné(e)!</p>
    <p style="${P}">Pour toute question, écrivez-moi à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>.</p>
    ${SIGN}`;
  return {
    subject: "You're invited: second Hudson open house, Tuesday August 18 🎶 / Portes ouvertes à Hudson le 18 août",
    html: wrap(inner, "A second Hudson open house on Tuesday, August 18 at 7:30 PM — come sing with us."),
  };
}

function renderHudsonOpenHouseReminder(r: Recipient) {
  const inner = `
    ${greetEn(r)}
    <p style="${P}">Just a quick note to say how much I'm looking forward to seeing you at the Hudson open house <strong>tomorrow night</strong>! It's going to be a lovely evening.</p>
    <div style="background:#ecfdf5;border-left:4px solid #10b981;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;"><strong>Tuesday, August 18, 2026</strong></p>
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;">7:30 PM</p>
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;">The Hudson Legion — 57 Beach Road, Hudson</p>
    </div>
    <p style="${P}">You don't need to bring anything — just yourself! We'll start with a brief rundown of what to expect during a Club Choir session, and then we'll learn a simplified song arrangement, Club Choir style. No auditions, no music reading, no pressure — just come ready to sing and have a good time.</p>
    <p style="${P}">Feel free to arrive a little early so you can get settled and have a chance to chat with everyone before we get started.</p>
    <p style="${P}">If you have any questions before tomorrow night, feel free to write to <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>. See you soon!</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">Petit mot pour vous dire à quel point j'ai hâte de vous voir à la soirée portes ouvertes de Hudson <strong>demain soir</strong>! Ce sera une belle soirée.</p>
    <div style="background:#ecfdf5;border-left:4px solid #10b981;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;"><strong>Mardi 18 août 2026</strong></p>
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;">19 h 30</p>
      <p style="margin:3px 0;font-size:15px;color:#0f3d2e;">La Légion de Hudson — 57 Beach Road, Hudson</p>
    </div>
    <p style="${P}">Vous n'avez rien à apporter — juste vous-même! Nous commencerons par un bref aperçu de ce à quoi ressemble une soirée avec Club Choir, puis nous apprendrons un arrangement de chanson simplifié, façon Club Choir. Sans audition, sans lecture de musique et sans pression — venez prêts à chanter et à passer un bon moment.</p>
    <p style="${P}">N'hésitez pas à arriver un peu en avance pour vous installer et avoir l'occasion de jaser un peu avec tout le monde avant de commencer.</p>
    <p style="${P}">Si vous avez des questions avant demain soir, n'hésitez pas à m'écrire à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>. À bientôt!</p>
    ${SIGN}`;
  return {
    subject: "See you tomorrow night at the Hudson open house 🎶 / Rendez-vous demain soir à Hudson",
    html: wrap(inner, "Tomorrow night at 7:30 PM — you don't need to bring anything, just yourself!"),
  };
}

function renderHudsonOpenHouseThanks(_r: Recipient) {
  const inner = `
    <p style="${P}">Hello everyone,</p>
    <p style="${P}">Thank you to everyone who attended our open house tonight! The energy was incredible, and the evening was a great success.</p>
    <p style="${P}">If you weren't able to attend but are interested in learning more about Club Choir, please feel free to email me with any questions at <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>.</p>
    <p style="${P}">For those who joined us tonight, you can reach me at the same email address with any questions. As promised during my presentation, here is the link for our upcoming session:</p>
    ${BTN(`${SITE_URL}/register`, "Register for the fall session")}
    <p style="${P}">The 14-week session begins <strong>September 8</strong>. Once you've completed the registration process, you'll have access to the members' section, where you can find the full schedule for the session. You'll also receive emails leading up to our first night confirming the start time and providing everything you need to get ready.</p>
    <p style="${P}">Thank you again for your enthusiasm. I look forward to singing with you!</p>
    ${SIGN}
    ${DIVIDER}
    <p style="${P}">Bonjour à tous et à toutes,</p>
    <p style="${P}">Merci à toutes les personnes qui sont venues à notre journée portes ouvertes ce soir! L'énergie était incroyable et la soirée fut un franc succès.</p>
    <p style="${P}">Si vous n'avez pas pu y assister mais que vous aimeriez en savoir plus sur Club Choir, n'hésitez pas à m'écrire pour toute question à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>.</p>
    <p style="${P}">Pour celles et ceux qui étaient des nôtres ce soir, vous pouvez me joindre à la même adresse pour toute question. Comme promis pendant ma présentation, voici le lien pour notre prochaine session :</p>
    ${BTN(`${SITE_URL}/register`, "S'inscrire à la session d'automne")}
    <p style="${P}">La session de 14 semaines débute le <strong>8 septembre</strong>. Une fois votre inscription complétée, vous aurez accès à la section des membres, où se trouve l'horaire complet de la session. Vous recevrez aussi des courriels avant notre première soirée pour confirmer l'heure de début et vous donner tout ce qu'il faut pour bien vous préparer.</p>
    <p style="${P}">Merci encore pour votre enthousiasme. J'ai hâte de chanter avec vous!</p>
    ${SIGN}`;
  return {
    subject: "Thank you for a wonderful open house 🎶 / Merci pour cette belle soirée portes ouvertes",
    html: wrap(inner, "Thank you for coming! Here's the registration link for our 14-week fall session starting September 8."),
  };
}

function renderBinderUnpaid(r: Recipient) {
  const loc = LOCATIONS[r.location];
  const whereEn = loc ? `<strong>${esc(loc.city)}</strong>` : "your location";
  const whereFr = loc ? `<strong>${esc(loc.city)}</strong>` : "votre groupe";
  const inner = `
    ${greetEn(r)}
    <p style="${P}">Big news: I'm off to buy <strong>binders</strong> 🎉 — one for every single singer joining us this fall (unless you are a returning member), it will soon be packed with the lyrics and everything you'll need for our 14 weeks together.</p>
    <p style="${P}">Which brings me to a small but important favour. Your spot for ${whereEn} is <strong>reserved but not yet confirmed</strong>, because your payment hasn't come in yet. I count binders (and chairs, and music) based on confirmed singers — so completing your registration this week makes sure there's a binder with your name on it.</p>
    ${detailsBox(r, "en")}
    ${PAYMENT_BOX_EN}
    <p style="${P}"><em>Already sent your payment? Thank you — ignore this one, and give me a shout if it hasn't been credited.</em></p>
    <p style="${P}">One more thing: I'll be sending out the <strong>important pre-season emails</strong> over the next couple of weeks to get everyone ready for our first night — start times, what to bring, parking tips. Remember, once your registration is complete you can create your profile and get access to the song list and schedule for the session. Confirmed members get all of it, and I'd hate for you to miss out.</p>
    <p style="${P}">Our first rehearsal is ${firstRehearsalEn(r)}. Let's get you on the list!</p>
    ${BTN(`${SITE_URL}/fall-registration`, "Complete my registration")}
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">Grande nouvelle : je pars acheter les <strong>cartables</strong> 🎉 — un pour chaque choriste qui se joint à nous cet automne (à moins que vous ne soyez un membre revenant), il sera bientôt rempli de paroles et de tout ce qu'il faut pour nos 14 semaines ensemble.</p>
    <p style="${P}">D'où ce petit service à vous demander. Votre place à ${whereFr} est <strong>réservée, mais pas encore confirmée</strong>, car votre paiement n'est pas encore arrivé. Je commande les cartables (et les chaises, et les partitions) selon le nombre de choristes confirmés — compléter votre inscription cette semaine garantit qu'un cartable portera votre nom.</p>
    ${detailsBox(r, "fr")}
    ${PAYMENT_BOX_FR}
    <p style="${P}"><em>Vous avez déjà envoyé votre paiement? Merci — ne tenez pas compte de ce rappel, et écrivez-moi s'il n'a pas été enregistré.</em></p>
    <p style="${P}">Autre chose : j'enverrai <strong>les importants courriels d'avant-saison</strong> au cours des prochaines semaines pour préparer notre première soirée — heure d'arrivée, quoi apporter, stationnement. N'oubliez pas qu'une fois votre inscription complétée, vous pourrez créer votre profil et accéder à la liste des chansons et à l'horaire de la session. Les membres confirmés reçoivent tout, et je ne voudrais pas que vous manquiez quoi que ce soit.</p>
    <p style="${P}">Notre première répétition a lieu ${firstRehearsalFr(r)}. Réservons votre cartable!</p>
    ${BTN(`${SITE_URL}/fall-registration`, "Compléter mon inscription")}
    ${SIGN}`;
  return {
    subject: `I'm buying binders — is one of them yours? 🎶 / J'achète les cartables — y en a-t-il un pour vous?`,
    html: wrap(inner, "Confirming numbers for binders this week — complete your registration so you don't miss the prep emails."),
  };
}

function renderBinderConsidering(r: Recipient) {
  const loc = LOCATIONS[r.location];
  const scheduleEn = loc
    ? `<p style="${P}">In <strong>${esc(loc.city)}</strong> we sing ${loc.dayEn} from ${loc.time} at ${esc(loc.venue)} (${esc(loc.address)}), ${loc.datesEn} — 14 weeks for <strong>$280</strong>, ending with a showcase for friends and family.</p>`
    : `<p style="${P}">We sing in Montreal, Hudson, Saint-Hubert and Pointe-Claire — one evening a week, 7:00–8:30 PM, 14 weeks for <strong>$280</strong>, ending with a showcase for friends and family.</p>`;
  const scheduleFr = loc
    ? `<p style="${P}">À <strong>${esc(loc.city)}</strong>, on chante les ${loc.dayFr.toLowerCase()} de ${loc.time} à ${esc(loc.venue)} (${esc(loc.address)}), du ${loc.datesFr} — 14 semaines pour <strong>280 $</strong>, avec un spectacle pour la famille et les amis en clôture.</p>`
    : `<p style="${P}">On chante à Montréal, Hudson, Saint-Hubert et Pointe-Claire — un soir par semaine, de 19 h à 20 h 30, 14 semaines pour <strong>280 $</strong>, avec un spectacle pour la famille et les amis en clôture.</p>`;
  const inner = `
    ${greetEn(r)}
    <p style="${P}">Quick note from the binder aisle — I'm buying <strong>one binder per singer</strong> for the fall season, and I'd love to have one waiting for you.</p>
    <p style="${P}">September is coming up fast, and over the next couple of weeks I'll be sending out the <strong>important pre-season emails</strong>: what to expect on the first night, when to arrive, what to bring. Remember, once your registration is complete you can create your profile and get access to the song list and schedule for the session. Those go to registered singers — so if you've been thinking "yes, but later", now's the moment so you don't miss out.</p>
    ${scheduleEn}
    <p style="${P}">No audition. No music reading. Just a room full of people having a great time singing songs you already love, ${firstRehearsalEn(r).replace("on <strong>", "starting <strong>").replace("in <strong>", "starting <strong>")}.</p>
    ${BTN(`${SITE_URL}/register`, "Register for the fall session")}
    <p style="${P}">Questions before you decide — location, fees, anything at all? Write me at <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a> and I'll answer personally.</p>
    <p style="${P}">If you're not ready to join us this session, please let me know so I don't bother you unnecessarily — I'll keep you on our list for the winter 2027 session and other Club Choir events.</p>
    <p style="${P}">Hope to be labelling a binder with your name this week!</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">Petit mot depuis l'allée des fournitures — j'achète <strong>un cartable par choriste</strong> pour la session d'automne, et j'aimerais bien en réserver un pour vous.</p>
    <p style="${P}">Septembre approche à grands pas, et au cours des prochaines semaines j'enverrai les <strong>courriels importants de préparation</strong> : à quoi s'attendre lors de la première soirée, l'heure d'arrivée, quoi apporter. N'oubliez pas qu'une fois votre inscription complétée, vous pourrez créer votre profil et accéder à la liste des chansons et à l'horaire de la session. Ils sont envoyés aux personnes inscrites — donc si vous vous disiez « oui, mais plus tard », c'est le moment pour ne rien manquer.</p>
    ${scheduleFr}
    <p style="${P}">Aucune audition. Aucune lecture de musique. Simplement une salle remplie de gens qui s'amusent à chanter des chansons qu'ils adorent déjà, dès ${firstRehearsalFr(r)}.</p>
    ${BTN(`${SITE_URL}/register`, "S'inscrire à la session d'automne")}
    <p style="${P}">Des questions avant de vous décider — lieu, frais, autre chose? Écrivez-moi à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a> et je vous répondrai personnellement.</p>
    <p style="${P}">Si vous n'êtes pas prêt(e) à vous joindre à nous cette session, faites-le-moi savoir pour ne pas vous déranger inutilement — je vous garderai sur ma liste pour la session d'hiver 2027 et d'autres événements de Club Choir.</p>
    <p style="${P}">J'espère écrire votre nom sur un cartable cette semaine!</p>
    ${SIGN}`;
  return {
    subject: `There's a binder with your name on it 🎶 / Il y a un cartable à votre nom`,
    html: wrap(inner, "Buying binders this week and sending pre-season emails soon — register so you don't miss out."),
  };
}

// ---------- first-night (week 1) templates ----------

// Location-specific logistics for the first rehearsal, bilingual
function firstNightLogistics(r: Recipient, lang: "en" | "fr"): string {
  const loc = LOCATIONS[r.location];
  const city = loc ? esc(loc.city) : "";
  const venueLine = loc
    ? (lang === "en"
      ? `<p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>Where:</strong> ${esc(loc.venue)}, ${esc(loc.address)}</p>`
      : `<p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>Où :</strong> ${esc(loc.venue)}, ${esc(loc.address)}</p>`)
    : "";
  let timeLine = "";
  let extra = "";
  if (r.location === "Hudson") {
    timeLine = lang === "en"
      ? `<p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>When:</strong> ${loc!.startEn} — please arrive at least 15 minutes early, singing starts at <strong>7:00 PM</strong></p>`
      : `<p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>Quand :</strong> ${loc!.startFr} — arrivez au moins 15 minutes à l'avance, on commence à chanter à <strong>19 h</strong></p>`;
    extra = lang === "en"
      ? `<p style="margin:10px 0 0;font-size:14px;color:#1e3a8a;line-height:1.6;">Hudson is back to its regular schedule — <strong>7:00 to 8:30 PM</strong>. No more burger night!</p>
         <p style="margin:6px 0 0;font-size:14px;color:#1e3a8a;line-height:1.6;"><strong>Parking:</strong> if you park in the restricted area, you'll be given a <strong>parking pass</strong> when you sign in.</p>`
      : `<p style="margin:10px 0 0;font-size:14px;color:#1e3a8a;line-height:1.6;">Hudson retrouve son horaire habituel — <strong>19 h à 20 h 30</strong>. Les soirées burgers sont terminées !</p>
         <p style="margin:6px 0 0;font-size:14px;color:#1e3a8a;line-height:1.6;"><strong>Stationnement :</strong> si vous vous garez dans la zone réservée, on vous remettra un <strong>laissez-passer de stationnement</strong> à l'accueil.</p>`;
  } else if (r.location === "Montreal") {
    timeLine = lang === "en"
      ? `<p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>When:</strong> ${loc!.startEn} — please arrive at least 15 minutes early (I will be there as of <strong>6:00 PM</strong>), we start singing at <strong>7:00 PM</strong></p>`
      : `<p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>Quand :</strong> ${loc!.startFr} — arrivez au moins 15 minutes à l'avance (je serai sur place dès <strong>18 h</strong>), on commence à chanter à <strong>19 h</strong></p>`;
    extra = lang === "en"
      ? `<p style="margin:10px 0 0;font-size:14px;color:#1e3a8a;line-height:1.6;"><strong>Accessibility:</strong> if you have mobility restrictions, there is an <strong>elevator to the right of the door</strong> as you enter the building.</p>`
      : `<p style="margin:10px 0 0;font-size:14px;color:#1e3a8a;line-height:1.6;"><strong>Accessibilité :</strong> si vous avez des restrictions de mobilité, il y a un <strong>ascenseur à droite de la porte</strong> en entrant dans l'édifice.</p>`;
  } else if (loc) {
    timeLine = lang === "en"
      ? `<p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>When:</strong> ${loc.startEn} — please arrive at least 15 minutes early (I will be there as of <strong>6:00 PM</strong>), we start singing at <strong>7:00 PM</strong></p>`
      : `<p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>Quand :</strong> ${loc.startFr} — arrivez au moins 15 minutes à l'avance (je serai sur place dès <strong>18 h</strong>), on commence à chanter à <strong>19 h</strong></p>`;
  }
  const title = lang === "en"
    ? `First night details${city ? ` — ${city}` : ""}`
    : `Détails de la première soirée${city ? ` — ${city}` : ""}`;
  return `
  <div style="background:#eff6ff;border-left:4px solid #3b82f6;border-radius:10px;padding:14px 18px;margin:18px 0;">
    <div style="font-weight:700;color:#1e3a8a;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">${title}</div>
    ${venueLine}
    ${timeLine}
    ${extra}
  </div>`;
}

function renderWelcomeNewPaid(r: Recipient) {
  const RES = `${SITE_URL}/resources/fall-2026`;
  const inner = `
    ${greetEn(r)}
    <p style="${P}"><strong>Welcome to Club Choir — and thank you for your payment!</strong> Your spot for the Fall 2026 session is officially confirmed. 🎶</p>
    <p style="${P}">Everything you need to know for your first night is below, so please read all the way to the end.</p>
    ${firstNightLogistics(r, "en")}
    <div style="background:#fdf2f8;border-left:4px solid #f472b6;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <div style="font-weight:700;color:#9d174d;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">What to bring</div>
      <p style="margin:3px 0;font-size:15px;color:#831843;">💧 <strong>Water</strong> — stay hydrated!</p>
      <p style="margin:3px 0;font-size:15px;color:#831843;">👓 <strong>Your reading glasses</strong>, if you need them.</p>
      <p style="margin:3px 0;font-size:15px;color:#831843;">🎵 Your <strong>binder</strong> with the session's lyric sheets will be waiting for you — it's yours to keep. <em>Returning members, please bring your binder from last session.</em></p>
    </div>
    <p style="${P}"><strong>Your song resources are ready.</strong> Recordings, lyrics, lyric slides and sheet music for the session live in the members section — new song resources are posted <strong>every Friday</strong>. Have a listen before we start if you'd like, or wait and learn it all together on your first night. No pressure either way!</p>
    ${BTN(RES, "Open the song resources")}
    <p style="${P}"><strong>First, create your member profile.</strong> The resources are for members only, so you'll need an account with the <strong>same email address you're reading this on</strong>. It takes about a minute: create your profile, then click the confirmation link we email you.</p>
    ${BTN(`${SITE_URL}/login?signup=1`, "Create my member profile")}
    <p style="${P}">If anything doesn't work — signing in, confirming your email, or opening a recording — write to me at <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a> and I'll sort it out with you.</p>
    <p style="${P}">I can't wait to sing with you!</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}"><strong>Bienvenue à Club Choir — et merci pour votre paiement!</strong> Votre place pour la session d'automne 2026 est officiellement confirmée. 🎶</p>
    <p style="${P}">Tout ce qu'il faut savoir pour votre première soirée se trouve ci-dessous — merci de lire jusqu'à la fin.</p>
    ${firstNightLogistics(r, "fr")}
    <div style="background:#fdf2f8;border-left:4px solid #f472b6;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <div style="font-weight:700;color:#9d174d;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">Quoi apporter</div>
      <p style="margin:3px 0;font-size:15px;color:#831843;">💧 <strong>De l'eau</strong> — restez hydraté(e)!</p>
      <p style="margin:3px 0;font-size:15px;color:#831843;">👓 <strong>Vos lunettes de lecture</strong>, si vous en avez besoin.</p>
      <p style="margin:3px 0;font-size:15px;color:#831843;">🎵 Votre <strong>cartable</strong> avec les paroles de la session vous attendra sur place — il est à vous. <em>Les membres de retour, veuillez apporter votre cartable de la dernière session.</em></p>
    </div>
    <p style="${P}"><strong>Vos ressources musicales sont prêtes.</strong> Enregistrements, paroles, diapositives et partitions se trouvent dans la section membres — de nouvelles ressources sont publiées <strong>chaque vendredi</strong>. Écoutez-les avant le début si vous le souhaitez, ou apprenez tout ensemble le premier soir. Aucune pression!</p>
    ${BTN(RES, "Voir les ressources musicales")}
    <p style="${P}"><strong>D'abord, créez votre profil membre.</strong> Les ressources sont réservées aux membres : utilisez la <strong>même adresse courriel</strong> que celle où vous lisez ce message. Ça prend une minute : créez votre profil, puis cliquez sur le lien de confirmation que nous vous enverrons.</p>
    ${BTN(`${SITE_URL}/login?signup=1`, "Créer mon profil membre")}
    <p style="${P}">Si quelque chose ne fonctionne pas — connexion, confirmation du courriel ou lecture d'un enregistrement — écrivez-moi à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a> et je m'en occupe avec vous.</p>
    <p style="${P}">J'ai très hâte de chanter avec vous!</p>
    ${SIGN}`;
  return {
    subject: `Welcome to Club Choir — you're all set! / Bienvenue à Club Choir — tout est prêt!`,
    html: wrap(inner, "Thank you for your payment — first night details, song resources and your member profile."),
  };
}

// Welcome for members who paid AFTER the first session night — no first-night
// logistics; focuses on profile setup, My Choir schedule, and song resources.
function renderWelcomeLatePaid(r: Recipient) {
  const RES = `${SITE_URL}/resources/fall-2026`;
  const inner = `
    ${greetEn(r)}
    <p style="${P}"><strong>Thank you so much for joining Club Choir!</strong> Your payment has been received and your spot for the Fall 2026 session is officially confirmed. Welcome aboard — we're so happy to have you. 🎶</p>
    <p style="${P}">Here's everything you need to get set up:</p>
    <div style="background:#fdf2f8;border-left:4px solid #f472b6;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <div style="font-weight:700;color:#9d174d;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">Step 1 — Set up your member profile</div>
      <p style="margin:3px 0;font-size:15px;color:#831843;line-height:1.6;">Everything for members lives behind your account. It takes about a minute: sign up with the <strong>same email address you're reading this on</strong>, then click the confirmation link we email you.</p>
    </div>
    ${BTN(`${SITE_URL}/login?signup=1`, "Set up my member profile")}
    ${detailsBox(r, "en")}
    <p style="${P}"><strong>Step 2 — Find your schedule.</strong> Once your account is set up, sign in and open the <strong>My Choir</strong> tab — your full session schedule with all the dates, times and the address for your location is right there.</p>
    <p style="${P}"><strong>Step 3 — Explore the song resources.</strong> Recordings, lyrics, lyric slides and sheet music for the songs we're learning this session live in the <strong>Fall 2026 Song Resources</strong> section of the My Choir tab — and new resources are posted every Friday.</p>
    ${BTN(RES, "Open the song resources")}
    <p style="${P}">If you have any issues at all — signing in, confirming your email, or opening a recording — just send me an email at <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a> and I'll get it sorted out with you right away.</p>
    <p style="${P}">See you at choir — I can't wait to sing with you!</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}"><strong>Merci beaucoup de vous joindre à Club Choir!</strong> Votre paiement a bien été reçu et votre place pour la session d'automne 2026 est officiellement confirmée. Bienvenue parmi nous — nous sommes ravis de vous accueillir. 🎶</p>
    <p style="${P}">Voici tout ce qu'il vous faut pour commencer :</p>
    <div style="background:#fdf2f8;border-left:4px solid #f472b6;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <div style="font-weight:700;color:#9d174d;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">Étape 1 — Créez votre profil membre</div>
      <p style="margin:3px 0;font-size:15px;color:#831843;line-height:1.6;">Tout le contenu des membres se trouve derrière votre compte. Ça prend environ une minute : inscrivez-vous avec la <strong>même adresse courriel</strong> que celle où vous lisez ce message, puis cliquez sur le lien de confirmation que nous vous enverrons.</p>
    </div>
    ${BTN(`${SITE_URL}/login?signup=1`, "Créer mon profil membre")}
    ${detailsBox(r, "fr")}
    <p style="${P}"><strong>Étape 2 — Consultez votre horaire.</strong> Une fois votre compte créé, connectez-vous et ouvrez l'onglet <strong>Ma chorale</strong> — votre horaire complet de la session (dates, heures et adresse de votre lieu) s'y trouve.</p>
    <p style="${P}"><strong>Étape 3 — Explorez les ressources musicales.</strong> Enregistrements, paroles, diapositives et partitions des chansons de la session se trouvent dans la section <strong>Ressources des chansons — automne 2026</strong> de l'onglet Ma chorale — et de nouvelles ressources sont ajoutées chaque vendredi.</p>
    ${BTN(RES, "Voir les ressources musicales")}
    <p style="${P}">Si vous avez le moindre problème — connexion, confirmation de votre courriel ou lecture d'un enregistrement — écrivez-moi simplement à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a> et je m'en occupe avec vous sans tarder.</p>
    <p style="${P}">À très bientôt à la chorale — j'ai tellement hâte de chanter avec vous!</p>
    ${SIGN}`;
  return {
    subject: `Welcome to Club Choir — let's get you set up! / Bienvenue à Club Choir — on vous prépare tout!`,
    html: wrap(inner, "Thank you for joining — set up your member profile, find your schedule and explore the song resources."),
  };
}

const LOCATION_PLAYLISTS: Record<string, string> = {
  "Montreal": "https://www.youtube.com/playlist?list=PLDPr7K5MJ3jg",
  "Hudson": "https://www.youtube.com/playlist?list=PLEvsVN88ZheA",
  "Saint-Hubert": "https://www.youtube.com/playlist?list=PLM-UFtmk2Vbw",
  "Pointe-Claire": "https://www.youtube.com/playlist?list=PLQCXwmjkrGsY",
};
const FALL_PLAYLIST = "https://www.youtube.com/playlist?list=PLcV8Anv7jfrk";

function renderResourcesWeek3(r: Recipient) {
  const THIS_WEEK = `${SITE_URL}/this-week`;
  const RES_URL = `${SITE_URL}/resources/fall-2026`;
  const CONCERT_LIST_URL = `${SITE_URL}/resources/fall-2026#concert-song-list`;
  const REGISTER_URL = `${SITE_URL}/register`;
  const playlist = LOCATION_PLAYLISTS[r.location] || FALL_PLAYLIST;
  const city = LOCATIONS[r.location]?.city || "";
  const linkBox = (lang: "en" | "fr") => {
    const items = lang === "en" ? [
      { n: "1", t: `<strong>This Week at Choir</strong> — your weekly message, reminders and announcements.`, url: THIS_WEEK, label: "Open This Week" },
      { n: "2", t: `<strong>Fall 2026 song resources</strong> — recordings, lyrics, lyric slides and sheet music for all 10 showcase songs, in showcase order.`, url: RES_URL, label: "Open the song resources" },
      { n: "3", t: `<strong>Session playlist</strong> — all the songs we're learning this fall, in one place.`, url: FALL_PLAYLIST, label: "Listen to the session playlist" },
      { n: "4", t: `<strong>Your location's video playlist${city ? ` (${esc(city)})` : ""}</strong> — the videos we record at the end of each session. This link never changes, and I upload new videos every week, so save it!`, url: playlist, label: "Watch your location's videos" },
      { n: "5", t: `<strong>Ailsa (YouTube Recordings)</strong> — my own recordings of the songs. A handy way to hear a part, learn a song or just sing along at home.`, url: "https://youtube.com/playlist?list=PLRCosHNTvops&si=2TDdHamGWowrP-_t", label: "Listen to Ailsa's recordings" },
    ] : [
      { n: "1", t: `<strong>Cette semaine à la chorale</strong> — votre message de la semaine, les rappels et les annonces.`, url: THIS_WEEK, label: "Voir Cette semaine" },
      { n: "2", t: `<strong>Ressources des chansons — automne 2026</strong> — enregistrements, paroles, diapositives et partitions des 10 chansons du spectacle, dans l'ordre du spectacle.`, url: RES_URL, label: "Voir les ressources" },
      { n: "3", t: `<strong>Liste de la session</strong> — toutes les chansons que nous apprenons cet automne, au même endroit.`, url: FALL_PLAYLIST, label: "Écouter la liste de la session" },
      { n: "4", t: `<strong>La liste de vidéos de votre lieu${city ? ` (${esc(city)})` : ""}</strong> — les vidéos que nous enregistrons à la fin de chaque séance. Ce lien ne change jamais et j'ajoute de nouvelles vidéos chaque semaine, alors gardez-le précieusement!`, url: playlist, label: "Voir les vidéos de votre lieu" },
      { n: "5", t: `<strong>Ailsa (enregistrements YouTube)</strong> — mes propres enregistrements des chansons. Une façon pratique d'entendre une partie, d'apprendre une chanson ou simplement de chanter à la maison.`, url: "https://youtube.com/playlist?list=PLRCosHNTvops&si=2TDdHamGWowrP-_t", label: "Écouter les enregistrements d'Ailsa" },
    ];
    return items.map((i) => `
      <div style="display:flex;align-items:flex-start;gap:10px;margin:0 0 14px;">
        <div style="flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:#f472b6;color:#ffffff;font-weight:700;font-size:14px;line-height:26px;text-align:center;font-family:Quicksand,Arial,sans-serif;">${i.n}</div>
        <div style="flex:1 1 auto;">
          <p style="margin:0 0 6px;font-size:15px;line-height:1.55;color:#1f2937;">${i.t}</p>
          <a href="${i.url}" style="color:#db2777;font-weight:600;font-size:14px;word-break:break-all;">${i.label} →</a>
        </div>
      </div>`).join("");
  };
  const inner = `
    <p style="${P}">Hi everyone,</p>
    <p style="${P}">We are almost there! Next week, Review Week 3, this is our final rehearsal week before showcase week. Here is what is ahead, and a few friendly reminders.</p>
    <p style="${P}"><strong>This week</strong></p>
    <p style="${P}">We will run the full concert from start to finish, standing in our places, with the song introductions in between each song. If you are introducing a song, this is the week to practise saying it out loud.</p>
    <p style="${P}">Please bring your binder, with your lyric sheets in showcase order and your part highlighted, plus your glasses and water. Review weeks are closed to guests, and if you cannot make your showcase night, please let me know as soon as possible.</p>
    <p style="${P}"><strong>Show night, arrival times</strong></p>
    <p style="${P}">On the night of your showcase, I will be at the venue from 5:00 PM, and our full dress rehearsal starts at 5:30 PM, so please arrive in time to be ready for 5:30. Friends and family start arriving at 6:30 PM, and around 6:50 PM I will gather everyone in the waiting area before we walk on stage.</p>
    <p style="${P}"><strong>What to wear</strong></p>
    <p style="${P}">Dark bottoms, jeans, pants or a skirt, any style is fine as long as they are dark. On top, a solid colour top, any style, as long as it is one solid colour. Black, white and grey count as colours too. The one thing to avoid is patterns.</p>
    <p style="${P}"><strong>No perfume, please</strong></p>
    <p style="${P}">Please do not wear any fragrance on show night. When we sing this close together, perfume can really affect people's breathing, and some of us have sensitivities and allergies. Thank you for keeping the air clear for everyone.</p>
    <p style="${P}"><strong>Water bottles</strong></p>
    <p style="${P}">You are welcome to bring a water bottle, just please pop it into a plastic container, so if it falls or gets kicked over it will not make a loud noise on the floor.</p>
    <p style="${P}"><strong>Free concert, food collection</strong></p>
    <p style="${P}">As always, our concert is free for all our friends and family. In exchange, we are collecting non-perishable items, including pharmaceutical items, to donate to a local organization in each area. Please bring something if you can.</p>
    <p style="${P}">See you next week, and thank you for all the joy you bring to every rehearsal!</p>
    ${SIGN}
    <p style="${P}"><strong>Your review links</strong></p>
    ${BTN(CONCERT_LIST_URL, "Open the concert song list")}
    ${linkBox("en")}
    ${BTN(REGISTER_URL, "Register for February")}
    ${BTN("https://g.page/r/CU1hiLJTYmtXEAE/review", "Leave us a Google review")}
    ${DIVIDER}
    <p style="${P}">Bonjour à toutes et à tous,</p>
    <p style="${P}">Nous y sommes presque ! La semaine prochaine, ce sera la semaine de révision 3, notre dernière semaine de répétition avant la semaine des spectacles. Voici ce qui nous attend, ainsi que quelques petits rappels.</p>
    <p style="${P}"><strong>Cette semaine</strong></p>
    <p style="${P}">Nous répéterons le concert complet du début à la fin, debout à nos places, avec les présentations entre chaque chanson. Si vous présentez une chanson, c'est le moment de vous exercer à la présenter à voix haute.</p>
    <p style="${P}">Apportez votre cartable, avec vos feuilles de paroles dans l'ordre du spectacle et votre partie surlignée, ainsi que vos lunettes et de l'eau. Les semaines de révision sont fermées aux invités. Si vous ne pouvez pas être là le soir de votre spectacle, veuillez me le dire dès que possible.</p>
    <p style="${P}"><strong>Le soir du spectacle : heures d'arrivée</strong></p>
    <p style="${P}">Le soir de votre spectacle, je serai sur place dès 17 h, et notre répétition générale complète commence à 17 h 30. Veuillez donc arriver à temps pour être prêts à 17 h 30. Les amis et la famille commencent à arriver à 18 h 30, et vers 18 h 50, je rassemblerai tout le monde dans l'espace d'attente avant notre entrée sur scène.</p>
    <p style="${P}"><strong>Quoi porter</strong></p>
    <p style="${P}">Un bas foncé : un jean, un pantalon ou une jupe, peu importe le style, pourvu qu'il soit foncé. Pour le haut, une couleur unie, peu importe le style, tant qu'il s'agit d'une seule couleur. Le noir, le blanc et le gris comptent aussi comme des couleurs. La seule chose à éviter, ce sont les motifs.</p>
    <p style="${P}"><strong>Pas de parfum, s'il vous plaît</strong></p>
    <p style="${P}">Veuillez ne porter aucun parfum ni produit parfumé le soir du spectacle. Lorsque nous chantons aussi près les uns des autres, le parfum peut vraiment affecter la respiration, et certains d'entre nous ont des sensibilités et des allergies. Merci de garder l'air sans parfum pour tout le monde.</p>
    <p style="${P}"><strong>Bouteilles d'eau</strong></p>
    <p style="${P}">Vous pouvez apporter une bouteille d'eau. Placez-la simplement dans un contenant en plastique pour qu'elle ne fasse pas de bruit sur le plancher si elle tombe ou si quelqu'un la renverse accidentellement avec le pied.</p>
    <p style="${P}"><strong>Concert gratuit et collecte de denrées</strong></p>
    <p style="${P}">Comme toujours, notre concert est gratuit pour tous nos amis et nos familles. En échange, nous recueillons des articles non périssables, y compris des produits pharmaceutiques, pour les donner à un organisme local dans chaque région. Apportez quelque chose si vous le pouvez.</p>
    <p style="${P}">À la semaine prochaine, et merci pour toute la joie que vous apportez à chaque répétition !</p>
    ${SIGN}
    <p style="${P}"><strong>Vos liens pour réviser</strong></p>
    ${BTN(CONCERT_LIST_URL, "Voir la liste des chansons du spectacle")}
    ${linkBox("fr")}
    ${BTN(REGISTER_URL, "S'inscrire pour février")}
    ${BTN("https://g.page/r/CU1hiLJTYmtXEAE/review", "Laisser un avis Google")}`;
  return {
    subject: `Week 13 — Review Week 3: our final rehearsal week! / Semaine 13 — Révision 3 : notre dernière semaine de répétition !`,
    html: wrap(inner, "Review Week 3 — our final rehearsal before showcase week. Full concert run-through and show night reminders."),
  };
}


function renderChoirTonight(r: Recipient) {
  const loc = LOCATIONS[r.location];
  const city = loc ? esc(loc.city) : "";
  const startEn = "7:00 PM";
  const startFr = "19 h";
  const whereEn = loc ? `${esc(loc.venue)}, ${esc(loc.address)}` : "your usual location";
  const whereFr = loc ? `${esc(loc.venue)}, ${esc(loc.address)}` : "votre lieu habituel";
  const RES = `${SITE_URL}/resources/fall-2026`;
  const CONCERT_LIST_URL = `${SITE_URL}/resources/fall-2026#concert-song-list`;
  const box = (lang: "en" | "fr") => `
    <div style="background:#eff6ff;border-left:4px solid #3b82f6;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <div style="font-weight:700;color:#1e3a8a;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">${lang === "en" ? `Tonight${city ? ` — ${city}` : ""}` : `Ce soir${city ? ` — ${city}` : ""}`}</div>
      <p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>${lang === "en" ? "Where:" : "Où :"}</strong> ${lang === "en" ? whereEn : whereFr}</p>
      <p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>${lang === "en" ? "We start singing at:" : "On commence à chanter à :"}</strong> ${lang === "en" ? startEn : startFr}</p>
    </div>`;
  const reminders = (lang: "en" | "fr") => {
    const lines = lang === "en" ? [
      `📖 <strong>No more screen at rehearsal</strong> from tonight on — please bring your <strong>binder</strong>, with your lyric sheets in <strong>showcase order</strong>.`,
      `✅ Check that you have <strong>all 10 songs</strong> in your binder.`,
      `🎨 <strong>Pink and Blue</strong> alternate between melody and parts depending on the song — check the concert song list for your part on each song, and <strong>highlight your own part</strong>.`,
      `👓 <strong>Your glasses</strong>, if you need them to read.`,
      `💧 <strong>Water</strong> — these preparation weeks might feel a little more intense, and singing is thirsty work!`,
      `🚪 Review weeks are <strong>closed to guests</strong>.`,
    ] : [
      `📖 <strong>Plus d'écran aux répétitions</strong> à partir de ce soir — veuillez apporter votre <strong>cartable</strong>, avec vos feuilles de paroles dans <strong>l'ordre du spectacle</strong>.`,
      `✅ Vérifiez que vous avez bien <strong>les 10 chansons</strong> dans votre cartable.`,
      `🎨 <strong>Rose et Bleu</strong> alternent entre la mélodie et les harmonies selon la chanson — consultez la liste des chansons du spectacle pour connaître votre partie dans chaque chanson, et <strong>surlignez votre partie</strong>.`,
      `👓 <strong>Vos lunettes</strong>, si vous en avez besoin pour lire.`,
      `💧 <strong>De l'eau</strong> — ces semaines de préparation pourraient être un peu plus intenses, et chanter donne soif!`,
      `🚪 Les semaines de révision sont <strong>fermées aux invités</strong>.`,
    ];
    return `
    <div style="background:#fdf2f8;border-left:4px solid #f472b6;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <div style="font-weight:700;color:#9d174d;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">${lang === "en" ? "Reminders for tonight" : "Rappels pour ce soir"}</div>
      ${lines.map((l) => `<p style="margin:6px 0;font-size:15px;color:#831843;line-height:1.55;">${l}</p>`).join("")}
    </div>`;
  };
  const inner = `
    ${greetEn(r)}
    <p style="${P}"><strong>It's choir night! 🎶</strong> Welcome to <strong>Review Week 1</strong>.</p>
    <p style="${P}">No new song tonight — we have learned all 10, and now the fun really starts: we put the whole show together, start to finish, in the order we will sing it. We will sing each song right through, then go back to the moments that need a little more love.</p>
    ${box("en")}
    ${reminders("en")}
    <p style="${P}">Not sure of the order or your part? The concert song list is on the song resources page, ready to download and print. I'll also bring printed copies for anyone who didn't get one last week.</p>
    ${BTN(CONCERT_LIST_URL, "Open the concert song list")}
    <p style="${P}">🎤 <strong>Introduce a song at the showcase!</strong> I'm looking for members to introduce our songs. I'll provide the introductions this week, and you're welcome to adjust yours — a personal story is always fun, and French or bilingual is up to you. <a href="mailto:${CONTACT}" style="color:#f472b6;">Email me</a> with the song you'd like — first come, first served!</p>
    <p style="${P}">💪 <strong>Want some extra practice?</strong> You're welcome to join any of the other choirs during the week for an additional rehearsal — completely optional. Your recordings, lyrics and Ailsa's YouTube recordings are all there to review at home too.</p>
    ${BTN(RES, "Open the song resources")}
    ${BTN("https://youtube.com/playlist?list=PLRCosHNTvops&si=2TDdHamGWowrP-_t", "Ailsa (YouTube Recordings)")}
    ${BTN("https://youtube.com/playlist?list=PLMuitaLUSyZs&si=xESO2NJJw30HF3kF", "Warm up with Singeo")}
    <p style="${P}">🎟️ <strong>Don't forget to send out your showcase invitations!</strong> They're on My Choir, ready to download — if you have any trouble, just email me and I'll send you a copy.</p>
    ${BTN(`${SITE_URL}/this-week#showcase-invitations`, "Get your showcase invitation")}
    <p style="${P}">If you're feeling sick, please rest at home and take good care of yourself. If you need help signing in, email me at <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>.</p>
    <p style="${P}"><strong>See you tonight — let's put our show together!</strong></p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}"><strong>C'est soir de chorale! 🎶</strong> Bienvenue à la <strong>semaine de révision 1</strong>.</p>
    <p style="${P}">Pas de nouvelle chanson ce soir — nous avons appris les 10, et c'est maintenant que le plaisir commence vraiment : nous assemblons tout le spectacle, du début à la fin, dans l'ordre où nous allons le chanter. Nous chanterons chaque chanson du début à la fin, puis nous reviendrons sur les passages qui ont besoin d'un peu plus d'amour.</p>
    ${box("fr")}
    ${reminders("fr")}
    <p style="${P}">Vous ne connaissez pas encore l'ordre ou votre partie? La liste des chansons du spectacle est sur la page des ressources, prête à télécharger et à imprimer. J'apporterai aussi des copies imprimées pour celles et ceux qui n'en ont pas reçu la semaine dernière.</p>
    ${BTN(CONCERT_LIST_URL, "Voir la liste des chansons du spectacle")}
    <p style="${P}">🎤 <strong>Présentez une chanson au spectacle!</strong> Je cherche des membres pour présenter nos chansons. Je fournirai les présentations cette semaine, et vous pourrez adapter la vôtre — une histoire personnelle, c'est toujours sympathique, et le français ou une version bilingue, c'est à vous de choisir. <a href="mailto:${CONTACT}" style="color:#f472b6;">Écrivez-moi</a> en m'indiquant la chanson que vous aimeriez — premier arrivé, premier servi!</p>
    <p style="${P}">💪 <strong>Envie de pratiquer un peu plus?</strong> Vous êtes les bienvenus à n'importe quelle autre chorale pendant la semaine pour une répétition supplémentaire — entièrement facultatif. Vos enregistrements, paroles et les enregistrements YouTube d'Ailsa sont aussi là pour réviser à la maison.</p>
    ${BTN(RES, "Voir les ressources musicales")}
    ${BTN("https://youtube.com/playlist?list=PLRCosHNTvops&si=2TDdHamGWowrP-_t", "Ailsa (enregistrements YouTube)")}
    ${BTN("https://youtube.com/playlist?list=PLMuitaLUSyZs&si=xESO2NJJw30HF3kF", "Échauffements vocaux avec Singeo")}
    <p style="${P}">🎟️ <strong>N'oubliez pas d'envoyer vos invitations au spectacle!</strong> Elles sont sur Ma chorale, prêtes à télécharger — en cas de difficulté, écrivez-moi et je vous en enverrai une copie.</p>
    ${BTN(`${SITE_URL}/this-week#showcase-invitations`, "Obtenir votre invitation")}
    <p style="${P}">Si vous ne vous sentez pas bien, reposez-vous à la maison et prenez soin de vous. Besoin d'aide pour vous connecter? Écrivez-moi à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>.</p>
    <p style="${P}"><strong>À ce soir — assemblons notre spectacle!</strong></p>
    ${SIGN}`;
  return {
    subject: `Week 11 — Review Week 1: choir tonight${city ? ` — ${city}` : ""}! 🎶 / Semaine 11 — Révision 1 : chorale ce soir${city ? ` — ${city}` : ""}!`,
    html: wrap(inner, "Review Week 1 tonight — bring your binder in showcase order. No more screen from tonight on!"),
  };
}

function renderCommunityUpdate(r: Recipient) {
  const TRY_URL = `${SITE_URL}/try`;
  const FB_URL = "https://www.facebook.com/clubchoir/";
  const name = esc(r.first_name) || "there";
  const inner = `
    ${greetEn(r)}
    <p style="${P}">I've been wanting to write you a little note, ${name}, because these past two weeks have honestly been something special — and you're a big part of that. Thank you for being here, for your voice, and for the warmth you bring into the room. Heading into <strong>Week 3</strong>, I couldn't be happier with how our community is coming together. 🌟</p>
    <p style="${P}">You know that feeling on choir night, when the room is buzzing and everyone leaves a little lighter than they arrived? If someone in your life could use an evening like that, I'd love to meet them. Over the next few weeks, friends are welcome to drop in for an evening — no commitment, no audition, just come with an open mind and see if it feels like home.</p>
    <p style="${P}">If you'd like to invite someone, here's the link to pass along:</p>
    ${BTN(TRY_URL, "Try a session")}
    <p style="${P}">And while I'm asking for favours — if you have a spare moment, we'd be so grateful for a like on our Facebook page. It's a small thing, but it's how more wonderful people like you find their way to us.</p>
    ${BTN(FB_URL, "Visit us on Facebook")}
    <p style="${P}">Thank you for being you, ${name}. See you at choir — I can't wait.</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">J'avais envie de t'écrire un petit mot, ${name}, parce que ces deux dernières semaines ont été vraiment spéciales — et tu y es pour beaucoup. Merci d'être là, pour ta voix et pour la chaleur que tu apportes dans la salle. À l'aube de la <strong>semaine 3</strong>, je ne pourrais pas être plus heureuse de voir notre communauté prendre forme. 🌟</p>
    <p style="${P}">Tu connais ce sentiment, le soir de la chorale, quand la salle vibre et que tout le monde repart un peu plus léger? Si quelqu'un dans ta vie aurait besoin d'une soirée comme ça, j'adorerais le ou la rencontrer. Au cours des prochaines semaines, les ami(e)s sont les bienvenu(e)s pour une soirée — sans engagement, sans audition, juste venir avec l'esprit ouvert et voir si l'on s'y sent chez soi.</p>
    <p style="${P}">Si tu veux inviter quelqu'un, voici le lien à partager :</p>
    ${BTN(TRY_URL, "Essayer une session")}
    <p style="${P}">Et pendant que j'y suis avec mes petites demandes — si tu as un moment, un « J'aime » sur notre page Facebook nous rendrait vraiment heureux. C'est un petit geste, mais c'est ainsi que d'autres personnes formidables comme toi nous découvrent.</p>
    ${BTN(FB_URL, "Nous visiter sur Facebook")}
    <p style="${P}">Merci d'être toi, ${name}. À la chorale — j'ai tellement hâte.</p>
    ${SIGN}`;
  return {
    subject: "A little thank-you, from me to you 🌟 / Un petit merci, de moi à toi",
    html: wrap(inner, "A personal thank-you for a wonderful start — plus a warm invitation to share choir with someone you love."),
  };
}

function renderGaryWhiteShoutout(r: Recipient) {
  const GARY_URL = "https://www.garywhite.ca";
  const POSTER_URL = "https://clubchoir.ca/__l5e/assets-v1/b6b3de9b-f6ab-4bd8-a972-17324267c0b8/gary-white-september-performances.png";
  const poster = `
    <div style="margin:22px 0 26px;text-align:center;">
      <img src="${POSTER_URL}" alt="Gary White performances at McKibbin's Dix30 and the Greenfield Park Legion" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:10px;margin:0 auto;" />
    </div>`;
  const inner = `
    ${greetEn(r)}
    <p style="${P}">As I mentioned at practice last night, our very own <strong>Gary White</strong> is performing twice over the next two days — and I wanted to make sure you knew where to find him!</p>
    <p style="${P}">Gary is the wonderful accompanist who keeps both our Saint-Hubert and Hudson choirs singing, smiling and on track each week. This is a little shout-out to him, and a warm invitation to go cheer him on if you can. 🎶</p>
    <div style="background:#fff7ed;border-left:4px solid #f59e0b;border-radius:10px;padding:16px 18px;margin:20px 0;">
      <p style="margin:0 0 10px;font-size:16px;line-height:1.55;color:#78350f;"><strong>Tonight — Thursday, September 24 at 9:00 PM</strong><br />Double Tonic at McKibbin's Dix30</p>
      <p style="margin:0;font-size:16px;line-height:1.55;color:#78350f;"><strong>Friday, September 25 at 7:00 PM</strong><br />Gary White live at the Greenfield Park Legion<br />205 Empire, Greenfield Park</p>
    </div>
    <p style="${P}"><strong>Both performances are free.</strong> If you're able to drop by, I know Gary would love to see some familiar choir faces in the room.</p>
    ${poster}
    <p style="${P}">You can also find Gary White Music on Facebook, or visit his website for more performance dates and locations:</p>
    ${BTN(GARY_URL, "See Gary's performance dates")}
    <p style="${P}">Let's show Gary a little Club Choir love — have a fantastic show, Gary!</p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    <p style="${P}">Comme je l'ai mentionné à la pratique hier soir, notre cher <strong>Gary White</strong> se produit deux fois au cours des deux prochains jours — et je voulais m'assurer que vous sachiez où le trouver!</p>
    <p style="${P}">Gary est le merveilleux accompagnateur qui fait chanter et sourire nos chorales de Saint-Hubert et de Hudson chaque semaine, tout en nous gardant sur la bonne voie. Voici donc un petit coup de chapeau pour lui, ainsi qu'une chaleureuse invitation à aller l'encourager si vous le pouvez. 🎶</p>
    <div style="background:#fff7ed;border-left:4px solid #f59e0b;border-radius:10px;padding:16px 18px;margin:20px 0;">
      <p style="margin:0 0 10px;font-size:16px;line-height:1.55;color:#78350f;"><strong>Ce soir — jeudi 24 septembre à 21 h</strong><br />Double Tonic au McKibbin's Dix30</p>
      <p style="margin:0;font-size:16px;line-height:1.55;color:#78350f;"><strong>Vendredi 25 septembre à 19 h</strong><br />Gary White en spectacle à la Légion de Greenfield Park<br />205, rue Empire, Greenfield Park</p>
    </div>
    <p style="${P}"><strong>Les deux spectacles sont gratuits.</strong> Si vous pouvez y passer, je sais que Gary sera heureux de voir quelques visages familiers de la chorale dans la salle.</p>
    ${poster}
    <p style="${P}">Vous pouvez aussi trouver Gary White Music sur Facebook ou visiter son site Web pour connaître ses prochaines dates et ses lieux de spectacle :</p>
    ${BTN(GARY_URL, "Voir les dates de spectacle de Gary")}
    <p style="${P}">Montrons à Gary tout l'amour de Club Choir — bon spectacle, Gary!</p>
    ${SIGN}`;
  return {
    subject: "Come cheer on Gary White this week! 🎶 / Venez encourager Gary White cette semaine!",
    html: wrap(inner, "Two free performances over the next two days — come cheer on our accompanist Gary White!"),
  };
}

async function loadShowcaseInvitations(supabase: any, locations: string[]): Promise<Record<string, EmailInvitation[]>> {
  const { data, error } = await supabase.from("song_resources")
    .select("location, part, file_name, storage_path")
    .eq("session_label", INVITATION_SESSION).eq("resource_type", "invitation");
  if (error) throw new Error("Could not load showcase invitations. Please try again.");
  const result: Record<string, EmailInvitation[]> = {};
  for (const location of [...new Set(locations)]) {
    result[location] = await Promise.all(invitationsForLocation(data || [], location).map(async (row) => {
      const { data: signed, error: signError } = await supabase.storage.from("song-resources")
        .createSignedUrl(row.storage_path, 60 * 60 * 24 * 365, { download: row.file_name });
      if (signError || !signed?.signedUrl) throw new Error(`${location}: could not prepare ${row.file_name}.`);
      const response = await fetch(signed.signedUrl, { method: "HEAD" });
      if (!response.ok) throw new Error(`${location}: invitation file is unavailable. Please upload it again.`);
      return { ...row, url: signed.signedUrl };
    }));
  }
  return result;
}

function renderShowcaseInvitations(r: Recipient, invitations: EmailInvitation[]) {
  const links = (lang: "en" | "fr") => invitations.map((inv) => {
    const portrait = inv.part?.startsWith("portrait");
    const english = inv.part?.endsWith("en");
    const label = lang === "en"
      ? `${portrait ? "Portrait" : "Landscape"} — ${english ? "English" : "French"}`
      : `${portrait ? "Portrait" : "Paysage"} — ${english ? "anglais" : "français"}`;
    return BTN(inv.url, `${lang === "en" ? "Download" : "Télécharger"} ${label}`);
  }).join("");
  const inner = `
    ${greetEn(r)}
    <p style="${P}"><strong>Our showcase invitations are ready!</strong> It’s time to invite your friends and family to come hear what we’ve been working on together. I’m so looking forward to sharing our music with them!</p>
    <p style="${P}">You’ll find your <strong>${esc(r.location)}</strong> invitations at the top of the <strong>My Choir</strong> page. Download and save them to your phone, tablet or computer, then share them by text or email. There are English and French versions in both portrait and landscape, so choose whichever works best for you.</p>
    ${BTN(`${SITE_URL}/this-week`, "Open My Choir")}
    <p style="${P}">I’ve also attached all four invitations for your location to this email. You can save the attachments directly, or use these download buttons:</p>
    ${links("en")}
    <h2 style="font-family:Quicksand,Arial,sans-serif;font-size:20px;">Let’s sing and celebrate — karaoke next Sunday! 🎤</h2>
    <p style="${P}">Our choir get-together is <strong>Sunday, November 1, 2026, from 2:00–5:00 PM</strong> at <strong>The Wheel Club, 3373 Cavendish, Montreal</strong>. All four locations are invited for a relaxed afternoon of karaoke and good company.</p>
    <p style="${P}">If you’d like to bring a friend or your spouse, please feel free to invite them. They’re very welcome! Thank you to everyone who has already replied. If you haven’t yet, let me know on My Choir whether you’ll be joining us.</p>
    ${BTN(`${SITE_URL}/this-week#choir-social-rsvp`, "Reply for the karaoke get-together")}
    <p style="${P}">I can’t wait to see you there — and to welcome your friends and family at our showcases!</p>
    ${SIGN}${DIVIDER}${greetFr(r)}
    <p style="${P}"><strong>Nos invitations aux spectacles sont prêtes!</strong> C’est le moment d’inviter vos amis et votre famille à venir entendre ce que nous préparons ensemble. J’ai tellement hâte de partager notre musique avec eux!</p>
    <p style="${P}">Vous trouverez les invitations de <strong>${esc(r.location)}</strong> tout en haut de la page <strong>Ma chorale</strong>. Téléchargez-les et enregistrez-les sur votre téléphone, votre tablette ou votre ordinateur, puis partagez-les par texto ou par courriel. Elles sont offertes en anglais et en français, en format portrait et paysage : choisissez ce qui vous convient le mieux.</p>
    ${BTN(`${SITE_URL}/this-week`, "Ouvrir Ma chorale")}
    <p style="${P}">J’ai aussi joint les quatre invitations de votre lieu à ce courriel. Vous pouvez enregistrer les pièces jointes directement ou utiliser ces boutons :</p>
    ${links("fr")}
    <h2 style="font-family:Quicksand,Arial,sans-serif;font-size:20px;">Chantons et célébrons — karaoké dimanche prochain! 🎤</h2>
    <p style="${P}">Notre rencontre aura lieu le <strong>dimanche 1er novembre 2026, de 14 h à 17 h</strong>, au <strong>Wheel Club, 3373 Cavendish, Montréal</strong>. Les membres de nos quatre lieux sont invités à un bel après-midi de karaoké en bonne compagnie.</p>
    <p style="${P}">Si vous souhaitez venir avec un ami, une amie ou votre conjoint ou conjointe, n’hésitez pas à les inviter. Ils sont les bienvenus! Merci à tous ceux qui ont déjà répondu. Si ce n’est pas encore fait, dites-moi sur Ma chorale si vous serez des nôtres.</p>
    ${BTN(`${SITE_URL}/this-week#choir-social-rsvp`, "Répondre pour la rencontre karaoké")}
    <p style="${P}">J’ai hâte de vous y retrouver — et d’accueillir vos amis et votre famille à nos spectacles!</p>
    ${SIGN}`;
  return { subject: `Your ${r.location} showcase invitations + karaoke next Sunday! / Vos invitations au spectacle + karaoké dimanche prochain!`, html: wrap(inner, "Save and share your showcase invitations, and bring a friend to karaoke on November 1!") };
}

// ---------- Winter Showcase invitation for Feb 2027 early registrants (not current members) ----------

const SHOWCASES: { city: string; dateEn: string; dateFr: string; venue: string; address: string }[] = [
  { city: "Montreal", dateEn: "Monday, December 7, 2026", dateFr: "lundi 7 décembre 2026", venue: "Paroisse Notre-Dame-De-Grâce", address: "5333 avenue Notre-Dame-De-Grâce (corner Décarie), Montréal" },
  { city: "Hudson", dateEn: "Tuesday, December 8, 2026", dateFr: "mardi 8 décembre 2026", venue: "Hudson Community Centre", address: "394 Rue Main, Hudson" },
  { city: "Saint-Hubert", dateEn: "Wednesday, December 9, 2026", dateFr: "mercredi 9 décembre 2026", venue: "St-Gabriel Catholic Church", address: "5070 Rue Gilbert, Saint-Hubert" },
  { city: "Pointe-Claire", dateEn: "Thursday, December 10, 2026", dateFr: "jeudi 10 décembre 2026", venue: "Valois United Church", address: "70 Av. Belmont, Pointe-Claire" },
];

function renderEarlyRegShowcase(r: Recipient) {
  const mine = SHOWCASES.find((s) => s.city === r.location);
  const cityFr = (c: string) => (c === "Montreal" ? "Montréal" : c);
  const timeEn = "Doors open 6:30 PM — show starts 7:00 PM";
  const timeFr = "Ouverture des portes à 18 h 30 — spectacle à 19 h";
  const myBox = (lang: "en" | "fr") => !mine ? "" : `
    <div style="background:#eff6ff;border-left:4px solid #3b82f6;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <div style="font-weight:700;color:#1e3a8a;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">${lang === "en" ? `Your showcase — ${esc(mine.city)}` : `Votre spectacle — ${esc(cityFr(mine.city))}`}</div>
      <p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>${lang === "en" ? "When:" : "Quand :"}</strong> ${lang === "en" ? mine.dateEn : mine.dateFr}</p>
      <p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>${lang === "en" ? "Time:" : "Heure :"}</strong> ${lang === "en" ? timeEn : timeFr}</p>
      <p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>${lang === "en" ? "Where:" : "Où :"}</strong> ${esc(mine.venue)}, ${esc(mine.address)}</p>
      <p style="margin:3px 0;font-size:15px;color:#1e3a8a;"><strong>${lang === "en" ? "Admission:" : "Entrée :"}</strong> ${lang === "en" ? "free" : "gratuite"}</p>
    </div>`;
  const allList = (lang: "en" | "fr") => `
    <div style="background:#fdf2f8;border-left:4px solid #f472b6;border-radius:10px;padding:14px 18px;margin:18px 0;">
      <div style="font-weight:700;color:#9d174d;margin-bottom:6px;font-family:Quicksand,Arial,sans-serif;">${lang === "en" ? "All four Winter Showcases" : "Nos quatre spectacles d'hiver"}</div>
      ${SHOWCASES.map((s) => `<p style="margin:8px 0;font-size:15px;color:#831843;line-height:1.5;"><strong>${esc(lang === "en" ? s.city : cityFr(s.city))}</strong> — ${lang === "en" ? s.dateEn : s.dateFr}<br/>${esc(s.venue)}, ${esc(s.address)}</p>`).join("")}
      <p style="margin:8px 0 0;font-size:14px;color:#831843;">${lang === "en" ? `Every showcase: ${timeEn}. Free admission.` : `Pour chaque spectacle : ${timeFr}. Entrée gratuite.`}</p>
    </div>`;
  const inner = `
    ${greetEn(r)}
    ${r.newsletter ? `<p style="${P}">Thank you so much for staying in touch with Club Choir — I'm so glad you're part of our community!</p>` : `<p style="${P}">Thank you so much for your interest in our <strong>February 2027 session</strong>! Whether you're all set or still thinking it over, I'd love to help you get a feel for what Club Choir is all about.</p>`}
    <p style="${P}">${r.newsletter ? "I'd love" : "Before we begin, I'd love"} for you to come and see one of our <strong>Winter Showcases</strong> this December. It's the very best way to get a sense of the vibe — and of what we work towards together during a session: weeks of learning songs, building harmonies and laughing a lot, all leading up to one joyful evening of song with friends and family.</p>
    ${myBox("en")}
    <p style="${P}">Can't make that night? You're welcome at <strong>any</strong> of our four showcases:</p>
    ${allList("en")}
    <p style="${P}">Feel free to bring someone along! We'll also be collecting non-perishable food items for the local food bank — every little bit helps (completely optional).</p>
    <p style="${P}">Questions? Just reply to this email or write to me at <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>.</p>
    <p style="${P}"><strong>I can't wait to see you there${r.newsletter ? "" : " — and, I hope, to start singing with you in February"}!</strong></p>
    ${SIGN}
    ${DIVIDER}
    ${greetFr(r)}
    ${r.newsletter ? `<p style="${P}">Merci beaucoup de suivre Club Choir — je suis si contente que vous fassiez partie de notre communauté!</p>` : `<p style="${P}">Merci beaucoup de votre intérêt pour notre <strong>session de février 2027</strong>! Que votre décision soit prise ou que vous y réfléchissiez encore, j'aimerais vous aider à découvrir ce qu'est Club Choir.</p>`}
    <p style="${P}">${r.newsletter ? "J'aimerais" : "Avant de commencer, j'aimerais"} beaucoup que vous veniez voir l'un de nos <strong>spectacles d'hiver</strong> en décembre. C'est la meilleure façon de découvrir l'ambiance — et ce vers quoi nous travaillons ensemble pendant une session : des semaines à apprendre des chansons, à bâtir des harmonies et à beaucoup rire, jusqu'à une belle soirée de chansons avec nos amis et nos familles.</p>
    ${myBox("fr")}
    <p style="${P}">Ce soir-là ne vous convient pas? Vous êtes le ou la bienvenu·e à <strong>n'importe lequel</strong> de nos quatre spectacles :</p>
    ${allList("fr")}
    <p style="${P}">N'hésitez pas à venir accompagné·e! Nous recueillerons aussi des denrées non périssables pour la banque alimentaire locale — chaque petit geste compte (entièrement facultatif).</p>
    <p style="${P}">Des questions? Répondez simplement à ce courriel ou écrivez-moi à <a href="mailto:${CONTACT}" style="color:#f472b6;">${CONTACT}</a>.</p>
    <p style="${P}"><strong>J'ai bien hâte de vous y voir${r.newsletter ? "" : " — et, je l'espère, de chanter avec vous en février"}!</strong></p>
    ${SIGN}`;
  return {
    subject: "You're invited to our Winter Showcase! 🎶 / Invitation à notre spectacle d'hiver!",
    html: wrap(inner, "Come see a Club Choir Winter Showcase in December — free admission, all four locations."),
  };
}

const SHOWCASE_WEEK_BLOCKS: Record<string, { en: string; fr: string }> = {
  "Montreal": {
    en: `<strong>Your concert: Monday, December 7</strong> — Paroisse Notre-Dame-de-Grâce, 5333 av. Notre-Dame-de-Grâce, Montreal.</p><p style="${P}"><strong>Parking:</strong> we have access to the parking lot next door at École Notre-Dame-de-Grâce — please use this parking lot when you arrive, and let your guests know they can park there too.`,
    fr: `<strong>Votre concert : lundi 7 décembre</strong> — Paroisse Notre-Dame-de-Grâce, 5333, av. Notre-Dame-de-Grâce, Montréal.</p><p style="${P}"><strong>Stationnement :</strong> nous avons accès au stationnement de l'école Notre-Dame-de-Grâce, juste à côté — utilisez ce stationnement à votre arrivée, et dites à vos invités qu'ils peuvent aussi s'y stationner.`,
  },
  "Hudson": {
    en: `<strong>Your concert: Tuesday, December 8</strong> — Hudson Community Centre, 394 Rue Main, Hudson.</p><p style="${P}">After the show, we celebrate with a potluck — bring a dish to share if you can.`,
    fr: `<strong>Votre concert : mardi 8 décembre</strong> — Centre communautaire de Hudson, 394, rue Main, Hudson.</p><p style="${P}">Après le spectacle, nous célébrons avec un repas-partage — apportez un plat à partager si vous le pouvez.`,
  },
  "Saint-Hubert": {
    en: `<strong>Your concert: Wednesday, December 9</strong> — St-Gabriel Catholic Church, 5070 Rue Gilbert, Saint-Hubert.</p><p style="${P}">After the show, we celebrate with a potluck — bring a dish to share if you can.`,
    fr: `<strong>Votre concert : mercredi 9 décembre</strong> — Église catholique Saint-Gabriel, 5070, rue Gilbert, Saint-Hubert.</p><p style="${P}">Après le spectacle, nous célébrons avec un repas-partage — apportez un plat à partager si vous le pouvez.`,
  },
  "Pointe-Claire": {
    en: `<strong>Your concert: Thursday, December 10</strong> — Valois United Church, 70 Av. Belmont, Pointe-Claire.</p><p style="${P}"><strong>Parking:</strong> we have permission to use the St. John Fisher School parking lot (87 Av. Belmont).</p><p style="${P}">After the show, we celebrate with a potluck — bring a dish to share if you can.`,
    fr: `<strong>Votre concert : jeudi 10 décembre</strong> — Église unie Valois, 70, av. Belmont, Pointe-Claire.</p><p style="${P}"><strong>Stationnement :</strong> nous avons la permission d'utiliser le stationnement de l'école St. John Fisher (87, av. Belmont).</p><p style="${P}">Après le spectacle, nous célébrons avec un repas-partage — apportez un plat à partager si vous le pouvez.`,
  },
};

const SHOWCASE_WEEK_REMINDERS = {
  en: [
    "Dress rehearsal is at 5:30 PM — please arrive in time to be ready (I will be there from 5:00 PM).",
    "Doors open to the audience at 6:30 PM, show at 7:00 PM sharp.",
    "Wear dark bottoms and a solid-coloured top (black, white, or grey are all fine) — no patterns, please.",
    "No fragrances, please.",
    "Wear or bring comfortable shoes — we will be standing for a while.",
    "Bring your water in a plastic bottle.",
    "Do not forget your glasses if you need them.",
    "Phones on silent during the show, please.",
    "Bring a non-perishable food item (or pharmaceutical item) for our collection.",
    "Invite your friends and family — and remind them! Life gets busy and people appreciate a friendly nudge. The concert is free.",
  ],
  fr: [
    "La répétition générale est à 17 h 30 — arrivez à temps pour être prêts (je serai sur place dès 17 h).",
    "Les portes ouvrent au public à 18 h 30, le spectacle commence à 19 h précises.",
    "Portez un bas foncé et un haut uni (noir, blanc ou gris, c'est parfait) — pas de motifs, s'il vous plaît.",
    "Aucun parfum, s'il vous plaît.",
    "Portez ou apportez des chaussures confortables — nous serons debout un bon moment.",
    "Apportez votre eau dans une bouteille de plastique.",
    "N'oubliez pas vos lunettes si vous en avez besoin.",
    "Téléphones en mode silencieux pendant le spectacle, s'il vous plaît.",
    "Apportez un aliment non périssable (ou un produit pharmaceutique) pour notre collecte.",
    "Invitez vos amis et votre famille — et rappelez-le-leur ! La vie est occupée et un petit rappel amical est toujours apprécié. Le concert est gratuit.",
  ],
};

function renderShowcaseWeek(location: string) {
  const block = SHOWCASE_WEEK_BLOCKS[location];
  const list = (items: string[]) => `<ul style="margin:0 0 14px;padding-left:20px;color:#111;font-size:15px;line-height:1.65;">${items.map((i) => `<li style="margin:0 0 6px;">${i}</li>`).join("")}</ul>`;
  const box = (html: string) => `<div style="background:#fdf2f8;border-left:4px solid #db2777;border-radius:10px;padding:14px 18px 2px;margin:18px 0;"><p style="${P}">${html}</p></div>`;
  const inner = `
    <p style="${P}">Hi everyone,</p>
    <p style="${P}">Showcase week is here — and before anything else, I just want to say thank you. We have worked so hard together this session. We have learned how to sing in unison, in harmony, and how to hold our own part while someone else sings a rhythmic part beside us. You have pushed yourselves beyond what you thought was possible — and we did it together. This week is the product of all that hard work, and next week we get to share it with our friends and family. You should all be so proud.</p>
    <p style="${P}">Whether this is your first Club Choir experience or your fourth, you are — and forever will be — part of the Club Choir family. You have all made this a successful and fun Club Choir session, and I could not be prouder of what we have created together. Now comes the best part: sharing it.</p>
    ${box(block.en)}
    <p style="${P}"><strong>A few reminders for your concert night:</strong></p>
    ${list(SHOWCASE_WEEK_REMINDERS.en)}
    <p style="${P}">Every resource you need for showcase week — your songs, your practice tracks, and this week's message — is on your <a href="https://clubchoir.ca/this-week" style="color:#2563eb;text-decoration:underline;">My Choir page</a>. And if you have any questions at all, just email me at <a href="mailto:ailsa@clubchoir.ca" style="color:#2563eb;text-decoration:underline;">ailsa@clubchoir.ca</a> — I am happy to help.</p>
    <p style="${P}">One big ask: if you haven't already, please leave us a review on <a href="https://g.page/r/CU1hiLJTYmtXEAE/review" style="color:#2563eb;text-decoration:underline;">Google</a> or on our <a href="https://www.facebook.com/clubchoir/" style="color:#2563eb;text-decoration:underline;">Facebook page</a>. Your words help new singers find their way to us — and they mean the world to me. Thank you!</p>
    <p style="${P}">Thank you for a wonderful session. See you at the showcase!</p>
    ${SIGN}
    ${DIVIDER}
    <p style="${P}">Bonjour à toutes et à tous,</p>
    <p style="${P}">La semaine des concerts est arrivée — et avant toute chose, je veux simplement vous dire merci. Nous avons travaillé si fort ensemble cette session. Nous avons appris à chanter à l’unisson, en harmonie, et à tenir notre propre partie pendant qu’une autre voix chante un rythme à côté de nous. Vous vous êtes dépassés au-delà de ce que vous croyiez possible — et nous l’avons fait ensemble. Cette semaine est le fruit de tout ce travail, et la semaine prochaine, nous pourrons le partager avec nos amis et nos familles. Vous pouvez toutes et tous être si fiers.</p>
    <p style="${P}">Que ce soit votre première expérience Club Choir ou votre quatrième, vous faites partie — et vous ferez toujours partie — de la famille Club Choir. Vous avez toutes et tous fait de cette session un succès et un moment de pur plaisir, et je ne pourrais pas être plus fière de ce que nous avons créé ensemble. Maintenant, le meilleur reste à venir : le partager.</p>
    ${box(block.fr)}
    <p style="${P}"><strong>Quelques rappels pour votre soirée de concert :</strong></p>
    ${list(SHOWCASE_WEEK_REMINDERS.fr)}
    <p style="${P}">Toutes les ressources dont vous avez besoin pour la semaine des concerts — vos chansons, vos pistes de pratique et le message de la semaine — se trouvent sur votre <a href="https://clubchoir.ca/this-week" style="color:#2563eb;text-decoration:underline;">page My Choir</a>. Et si vous avez des questions, écrivez-moi simplement à <a href="mailto:ailsa@clubchoir.ca" style="color:#2563eb;text-decoration:underline;">ailsa@clubchoir.ca</a> — je serai ravie de vous aider.</p>
    <p style="${P}">Une grande demande : si ce n'est pas déjà fait, laissez-nous un avis sur <a href="https://g.page/r/CU1hiLJTYmtXEAE/review" style="color:#2563eb;text-decoration:underline;">Google</a> ou sur notre <a href="https://www.facebook.com/clubchoir/" style="color:#2563eb;text-decoration:underline;">page Facebook</a>. Vos mots aident de nouveaux chanteurs à nous trouver — et ils comptent énormément pour moi. Merci !</p>
    <p style="${P}">Merci pour cette belle session. À très bientôt au concert !</p>
    ${SIGN}`;
  return {
    subject: "Showcase Week — see you at the concert! / Semaine des concerts — à très bientôt !",
    html: wrap(inner, "Showcase week is here — your concert details and reminders."),
  };
}

function renderEmail(segment: Segment, r: Recipient, invitations: EmailInvitation[] = [], unsubscribe?: { link: string; header: string }): { subject: string; html: string } {
  if (isOutreach(segment)) return renderOutreach(segment, r, outreachMontrealTaken, unsubscribe?.link);
  if (segment === HUDSON_NEW_YEAR_SEGMENT) return renderHudsonNewYearCampaign();
  const videoLocation = fallVideoLocation(segment);
  if (videoLocation) return renderShowcaseCampaign(videoLocation, r.first_name);
  if (segment === "early-credit-rachel") return renderCreditWelcome();
  if (earlyLocation(segment)) return renderEarlyWelcome(r);
  if (segment === SHOWCASE_SEGMENT) return renderShowcaseInvitations(r, invitations);
  if (segment === "early-reg-showcase") return renderEarlyRegShowcase(r);
  if (SHOWCASE_WEEK_LOCATION[segment]) return renderShowcaseWeek(SHOWCASE_WEEK_LOCATION[segment]!);

  if (segment === "fall-paid") return renderPaid(r);
  if (segment === "fall-unpaid") return renderUnpaid(r);
  if (segment === "fall-unpaid-reminder") return renderUnpaidReminder(r);
  if (segment === "fall-considering-reminder") return renderConsideringReminder(r);
  if (segment === "hudson-open-house") return renderHudsonOpenHouse(r);
  if (segment === "hudson-open-house-reminder") return renderHudsonOpenHouseReminder(r);
  if (segment === "hudson-open-house-thanks") return renderHudsonOpenHouseThanks(r);
  if (segment === "binder-count-unpaid") return renderBinderUnpaid(r);
  if (segment === "binder-count-considering") return renderBinderConsidering(r);
  
  if (segment === "resources-week3-paid") return renderResourcesWeek3(r);
  if (segment === "welcome-new-paid") return renderWelcomeNewPaid(r);
  if (segment === "welcome-late-paid") return renderWelcomeLatePaid(r);
  if (segment === "choir-tonight") return renderChoirTonight(r);
  return renderConsidering(r);
}

// ---------- recipients ----------

// Never-email addresses (test accounts etc.) — blocked on every path, no exceptions.
const NEVER_EMAIL = new Set<string>(["testmember@clubchoir.ca"]);

// Montreal places taken, refreshed from the live registrations each time an outreach list is loaded.
let outreachMontrealTaken = 0;

async function outreachUnsubscribe(email: string): Promise<{ link: string; header: string }> {
  const secret = Deno.env.get("UNSUBSCRIBE_SECRET");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!secret || !supabaseUrl) throw new Error("Unsubscribe is not configured");
  return buildUnsubscribeUrls(email, secret, supabaseUrl, SITE_URL);
}

async function loadRecipients(supabase: any, segment: Segment): Promise<Recipient[]> {
  if (isOutreach(segment)) {
    // Page through every source; never truncate recipients or exclusions.
    const readAll = async (table: string, columns: string) => {
      const rows: any[] = [];
      for (;;) {
        const { data, error } = await supabase.from(table).select(columns).order("id").range(rows.length, rows.length + 499);
        if (error) throw error;
        if (!data?.length) return rows;
        rows.push(...data);
      }
    };
    const [registrations, contacts, unsubscribes] = await Promise.all([
      readAll("session_registrations", "id,email,first_name,last_name,location,session_label,payment_status,is_returning_member,removed_at,created_at"),
      readAll("members", "id,email,first_name,last_name,location,created_at,crm_tags,archived_at"),
      readAll("email_unsubscribes", "id,email"),
    ]);
    const extraSources = segment === 'ws27-past-interest' ? await (async () => {
      const [prospects, trial_guests, open_house_rsvps, member_sessions] = await Promise.all([
        readAll("prospects", "id,email,first_name,last_name,locations,created_at"),
        readAll("trial_guests", "id,email,first_name,last_name,location,created_at"),
        readAll("open_house_rsvps", "id,email,first_name,last_name,location,created_at"),
        readAll("member_sessions", "id,member_id,session_name"),
      ]);
      return { prospects, trial_guests, open_house_rsvps, member_sessions };
    })() : {};
    const sources = { ...extraSources, unsubscribedEmails: unsubscribes.map((r: any) => r.email) };
    outreachMontrealTaken = montrealPlacesTaken(registrations);
    return outreachAudiences(registrations, contacts, sources)[segment];
  }
  const videoLocation = segment === HUDSON_NEW_YEAR_SEGMENT ? "Hudson" : fallVideoLocation(segment);
  if (videoLocation) {
    const readAll = async (table: string, columns: string, fall = false) => {
      const rows: any[] = [];
      for (;;) {
        let query = supabase.from(table).select(columns).order("id").range(rows.length, rows.length + 499);
        if (fall) query = query.eq("session_label", "fall-2026");
        const { data, error } = await query;
        if (error) throw error;
        if (!data?.length) return rows;
        rows.push(...data);
      }
    };
    const [registrations, contacts] = await Promise.all([
      readAll("session_registrations", "id,email,first_name,last_name,location,session_label,payment_status,removed_at", true),
      readAll("members", "id,email,crm_tags"),
    ]);
    return showcaseAudience(registrations, contacts, videoLocation);
  }
  const campaignLocation = earlyLocation(segment);
  if (campaignLocation) {
    // Page through both tables; never silently truncate the paid exclusion set.
    const readAll = async (table: string, columns: string, session = false) => {
      const rows: any[] = [];
      for (;;) {
        let query = supabase.from(table).select(columns).order("id").range(rows.length, rows.length + 499);
        if (session) query = query.eq("session_label", "winter-spring-2027");
        const { data, error } = await query;
        if (error) throw error;
        if (!data?.length) return rows;
        rows.push(...data);
      }
    };
    const [regs, members] = await Promise.all([
      readAll("session_registrations", "id,email,first_name,last_name,location,payment_status,session_label", true),
      readAll("members", "id,email,crm_tags,archived_at"),
    ]);
    return (segment === "early-credit-rachel" ? creditRecipients(regs) : earlyRecipients(regs, members, campaignLocation)).filter(r => !NEVER_EMAIL.has(r.email));
  }
  const loaded = await loadRecipientsInner(supabase, segment);
  if (segment === SHOWCASE_SEGMENT) {
    const { data, error } = await supabase.from("members").select("email, status, archived_at");
    if (error) throw error;
    const inactive = new Set((data || []).filter((m: any) => m.archived_at || m.status === "INACTIVE").map((m: any) => String(m.email || "").trim().toLowerCase()));
    return loaded.filter((r) => !inactive.has(r.email) && !NEVER_EMAIL.has(r.email));
  }
  return loaded.filter((r) => !NEVER_EMAIL.has(String(r.email || "").toLowerCase().trim()));
}

async function loadRecipientsInner(supabase: any, segment: Segment): Promise<Recipient[]> {
  const { data: memberRows } = await supabase.from("members").select("email, first_name, last_name, location, crm_tags, archived_at");
  const suppressed = new Set<string>();
  // Guest-list people are invited to try the first night; they must never get payment emails/reminders
  const guestList = new Set<string>();
  // Registered singers paying cash/cheque on the first night (no-payment-emails WITHOUT guest-list)
  const cashFirstNight = new Set<string>();
  for (const m of memberRows || []) {
    if (!m.email) continue;
    const e = String(m.email).toLowerCase();
    const tags = Array.isArray(m.crm_tags) ? m.crm_tags : [];
    if (tags.includes("no-email")) suppressed.add(e);
    if (tags.includes("guest-list")) guestList.add(e);
    else if (tags.includes("no-payment-emails")) cashFirstNight.add(e);
  }


  const { data: allRegs } = await supabase
    .from("session_registrations")
    .select("email, first_name, last_name, location, payment_status, session_label, updated_at");

  const paidMap = new Map<string, Recipient>();
  // "Welcome — New Paid Member" only goes to people marked paid from Sept 5, 2026 onward
  const WELCOME_CUTOFF = new Date("2026-09-05T00:00:00-04:00").getTime();
  const newlyPaidMap = new Map<string, Recipient>();
  const unpaidMap = new Map<string, Recipient>();
  const fallEmails = new Set<string>();

  for (const r of allRegs || []) {
    if (r.session_label !== "fall-2026") continue;
    const e = String(r.email || "").trim().toLowerCase();
    if (!e.includes("@") || suppressed.has(e)) continue;
    fallEmails.add(e);
    const rec: Recipient = {
      email: e,
      first_name: r.first_name || "",
      last_name: r.last_name || "",
      location: normLocation(r.location),
    };
    if (r.payment_status === "paid") {
      if (!paidMap.has(e)) paidMap.set(e, rec);
      if (+new Date(r.updated_at || 0) >= WELCOME_CUTOFF && !newlyPaidMap.has(e)) newlyPaidMap.set(e, rec);
    } else if (!unpaidMap.has(e)) {
      unpaidMap.set(e, rec);
    }
  }
  // A person who paid on any registration should never also be in the unpaid list
  for (const e of paidMap.keys()) unpaidMap.delete(e);
  // Registered singers paying cash/cheque on the first night (tagged no-payment-emails
  // and NOT guest-list) are confirmed attendees: they belong on the first-night/paid mailing list.
  for (const [e, rec] of unpaidMap.entries()) {
    if (cashFirstNight.has(e) && !paidMap.has(e)) paidMap.set(e, rec);
  }
  // Guest list never receives payment reminders (guest-list + cash-first-night both excluded)
  for (const e of guestList) unpaidMap.delete(e);
  for (const e of cashFirstNight) unpaidMap.delete(e);


  if (segment === "welcome-new-paid" || segment === "welcome-late-paid") return Array.from(newlyPaidMap.values());

  if (segment === "fall-paid" || segment === "resources-week3-paid" || segment === SHOWCASE_SEGMENT) return Array.from(paidMap.values());

  if (SHOWCASE_WEEK_LOCATION[segment]) {
    const loc = SHOWCASE_WEEK_LOCATION[segment];
    return Array.from(paidMap.values()).filter((r) => r.location === loc);
  }

  if (segment === "choir-tonight") {
    // Same-day reminders are for paid Fall 2026 members only.
    return Array.from(paidMap.values());
  }

  if (segment === "early-reg-showcase") {
    // Feb 2027 early registrants who are NOT already active members
    // (no paid Fall 2026 registration, member status not ACTIVE, not no-email).
    const { data: statusRows } = await supabase.from("members").select("email, status");
    const activeMembers = new Set<string>();
    for (const m of statusRows || []) {
      if (m.email && m.status === "ACTIVE") activeMembers.add(String(m.email).trim().toLowerCase());
    }
    const nice = (v: any) => {
      const t = String(v || "").trim();
      return t && t === t.toLowerCase() ? t.replace(/(^|[\s'-])(\p{L})/gu, (_m: string, a: string, b: string) => a + b.toUpperCase()) : t;
    };
    const early = new Map<string, Recipient>();
    const sorted = [...(allRegs || [])].sort((a: any, b: any) => +new Date(b.updated_at || 0) - +new Date(a.updated_at || 0));
    for (const r of sorted) {
      if (r.session_label !== "winter-spring-2027") continue;
      const e = String(r.email || "").trim().toLowerCase();
      if (!e.includes("@") || suppressed.has(e) || paidMap.has(e) || activeMembers.has(e) || early.has(e)) continue;
      early.set(e, { email: e, first_name: nice(r.first_name), last_name: nice(r.last_name), location: normLocation(r.location) });
    }
    // Newsletter sign-ups (prospects) who aren't current members get the same invitation
    const { data: subs } = await supabase.from("prospects").select("email, first_name, last_name, locations, created_at").order("created_at", { ascending: false });
    for (const p of subs || []) {
      const e = String(p.email || "").trim().toLowerCase();
      if (!e.includes("@") || suppressed.has(e) || paidMap.has(e) || activeMembers.has(e) || early.has(e)) continue;
      early.set(e, { email: e, first_name: nice(p.first_name), last_name: nice(p.last_name), location: normLocation(Array.isArray(p.locations) ? p.locations[0] : ""), newsletter: true });
    }
    return Array.from(early.values());
  }

  if (segment === "fall-unpaid" || segment === "fall-unpaid-reminder" || segment === "binder-count-unpaid") return Array.from(unpaidMap.values());

  if (segment === "hudson-open-house") {
    const { data: allRsvps } = await supabase
      .from("open_house_rsvps")
      .select("email, first_name, last_name, location, landing_page, source_campaign, utm_campaign, created_at");
    const already = new Set<string>();
    for (const g of allRsvps || []) {
      if (isAug18Rsvp(g)) already.add(String(g.email || "").trim().toLowerCase());
    }
    for (const r of allRegs || []) {
      if (r.session_label === "open-house-2026" && isAug18Rsvp(r)) {
        already.add(String(r.email || "").trim().toLowerCase());
      }
    }

    const hudson = new Map<string, Recipient>();
    const addH = (email: any, first: any, last: any, location: any) => {
      const e = String(email || "").trim().toLowerCase();
      if (!e.includes("@") || suppressed.has(e) || already.has(e)) return;
      if (normLocation(location) !== "Hudson") return;
      if (hudson.has(e)) return;
      hudson.set(e, { email: e, first_name: first || "", last_name: last || "", location: "Hudson" });
    };
    for (const r of allRegs || []) addH(r.email, r.first_name, r.last_name, r.location);
    for (const g of allRsvps || []) addH(g.email, g.first_name, g.last_name, g.location);
    const { data: hProspects } = await supabase.from("prospects").select("email, first_name, last_name, locations");
    for (const p of hProspects || []) addH(p.email, p.first_name, p.last_name, Array.isArray(p.locations) ? p.locations[0] : "");
    for (const m of memberRows || []) {
      if (m.archived_at) continue;
      addH(m.email, m.first_name, m.last_name, m.location);
    }
    return Array.from(hudson.values());
  }

  if (segment === "hudson-open-house-thanks") {
    // Everyone who RSVP'd for the Aug 18 Hudson open house, plus contacts tagged for it
    const { data: allRsvps } = await supabase
      .from("open_house_rsvps")
      .select("email, first_name, last_name, location, landing_page, source_campaign, utm_campaign, created_at");
    const { data: ohRegs } = await supabase
      .from("session_registrations")
      .select("email, first_name, last_name, location, landing_page, utm_campaign, created_at")
      .eq("session_label", "open-house-2026");
    const list = new Map<string, Recipient>();
    const addT = (email: any, first: any, last: any, location: any) => {
      const e = String(email || "").trim().toLowerCase();
      if (!e.includes("@") || suppressed.has(e) || list.has(e)) return;
      list.set(e, { email: e, first_name: first || "", last_name: last || "", location: normLocation(location) || "Hudson" });
    };
    for (const g of allRsvps || []) if (isAug18Rsvp(g)) addT(g.email, g.first_name, g.last_name, g.location);
    for (const r of ohRegs || []) if (isAug18Rsvp(r)) addT(r.email, r.first_name, r.last_name, r.location);
    for (const m of memberRows || []) {
      if (m.archived_at) continue;
      if (Array.isArray(m.crm_tags) && m.crm_tags.includes("hudson-open-house-aug18")) {
        addT(m.email, m.first_name, m.last_name, m.location);
      }
    }
    return Array.from(list.values());
  }

  if (segment === "hudson-open-house-reminder") {
    // Everyone who has RSVP'd for the Aug 18 Hudson open house
    const { data: allRsvps } = await supabase
      .from("open_house_rsvps")
      .select("email, first_name, last_name, location, landing_page, source_campaign, utm_campaign, created_at");
    const { data: ohRegs } = await supabase
      .from("session_registrations")
      .select("email, first_name, last_name, location, landing_page, utm_campaign, created_at")
      .eq("session_label", "open-house-2026");
    const going = new Map<string, Recipient>();
    const addGoing = (email: any, first: any, last: any) => {
      const e = String(email || "").trim().toLowerCase();
      if (!e.includes("@") || suppressed.has(e)) return;
      if (going.has(e)) return;
      going.set(e, { email: e, first_name: first || "", last_name: last || "", location: "Hudson" });
    };
    for (const g of allRsvps || []) {
      if (isAug18Rsvp(g)) addGoing(g.email, g.first_name, g.last_name);
    }
    for (const r of ohRegs || []) {
      if (isAug18Rsvp(r)) addGoing(r.email, r.first_name, r.last_name);
    }
    return Array.from(going.values());
  }


  // Everyone else: any contact with no fall-2026 registration at all
  const rest = new Map<string, Recipient>();
  const add = (email: any, first: any, last: any, location: any) => {
    const e = String(email || "").trim().toLowerCase();
    if (!e.includes("@")) return;
    if (suppressed.has(e) || fallEmails.has(e)) return;
    const loc = normLocation(location);
    const existing = rest.get(e);
    if (existing) {
      if (!existing.location && loc) existing.location = loc;
      if (!existing.first_name && first) existing.first_name = first;
      return;
    }
    rest.set(e, { email: e, first_name: first || "", last_name: last || "", location: loc });
  };

  // Open house / try-a-session registrations carry the most reliable location
  for (const r of allRegs || []) {
    if (r.session_label === "fall-2026") continue;
    add(r.email, r.first_name, r.last_name, r.location);
  }

  const { data: rsvps } = await supabase.from("open_house_rsvps").select("email, first_name, last_name, location");
  for (const g of rsvps || []) add(g.email, g.first_name, g.last_name, g.location);

  const { data: prospects } = await supabase.from("prospects").select("email, first_name, last_name, locations");
  for (const p of prospects || []) add(p.email, p.first_name, p.last_name, Array.isArray(p.locations) ? p.locations[0] : "");

  for (const m of memberRows || []) {
    if (m.archived_at) continue;
    if (Array.isArray(m.crm_tags) && m.crm_tags.includes("no-email")) continue;
    add(m.email, m.first_name, m.last_name, m.location);
  }

  return Array.from(rest.values());
}

// Addresses that must be skipped: already sent this campaign, or already sent a
// mutually-exclusive welcome campaign.
const EXCLUSIVE_GROUPS: string[][] = [
  ["welcome-new-paid", "welcome-late-paid"],
];

async function loadAlreadySent(
  supabase: any,
  segment: Segment,
  sameKeyOnly = false,
): Promise<Set<string>> {
  const keys = [CAMPAIGN_KEYS[segment]];
  if (!sameKeyOnly) {
    for (const g of EXCLUSIVE_GROUPS) {
      if (!g.includes(segment)) continue;
      for (const s of g) {
        if (s !== segment && CAMPAIGN_KEYS[s as Segment]) keys.push(CAMPAIGN_KEYS[s as Segment]);
      }
    }
  }
  const skip = new Set<string>();
  let sentQuery = supabase.from("campaign_sends").select("recipient_email").in("campaign_key", keys);
  // Only successful sends count, so anyone who failed (e.g. provider rate limit) can be re-sent.
  sentQuery = sentQuery.eq("status", "sent");
  const { data } = await sentQuery;
  for (const r of data || []) skip.add(String(r.recipient_email).toLowerCase());
  return skip;
}

function validateRecipients(recipients: Recipient[], relaxed = false): RecipientIssue[] {
  const seen = new Set<string>();
  const issues: RecipientIssue[] = [];
  for (const r of recipients) {
    const problems: string[] = [];
    const email = String(r.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push("invalid email");
    // Outreach emails fall back to "Hi," and the general location order, so neither is required.
    if (!relaxed && !String(r.first_name || "").trim()) problems.push("missing first name");
    if (!relaxed && !LOCATION_KEYS.includes(r.location)) problems.push("missing or invalid location");
    if (seen.has(email)) problems.push("duplicate email");
    seen.add(email);
    if (problems.length) issues.push({ email: email || "(missing email)", problems });
  }
  return issues;
}

async function buildPreflight(segment: Segment, location: string, recipients: Recipient[]) {
  const manifest: RecipientManifestItem[] = recipients
    .map((r) => ({ ...r, subject: renderEmail(segment, r).subject }))
    .sort((a, b) => a.email.localeCompare(b.email));
  const canonical = JSON.stringify({
    campaignKey: CAMPAIGN_KEYS[segment], segment, location,
    recipients: manifest.map((r) => ({
      email: r.email, first_name: r.first_name, last_name: r.last_name,
      location: r.location, subject: r.subject,
    })),
  });
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  const fingerprint = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return { manifest, fingerprint, issues: validateRecipients(recipients, isOutreach(segment)) };
}

// ---------- handler ----------


serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const unauthorized = (msg: string) =>
    new Response(JSON.stringify({ error: msg, code: "unauthenticated" }), {
      status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  try {
    // Scheduled (cron) callers authenticate with a token stored in the private
    // cron_tokens table instead of an admin login.
    const presentedToken = req.headers.get("x-cron-token") || "";
    let isCron = false;
    if (presentedToken) {
      const admin = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      );
      const { data: tokenRow } = await admin
        .from("cron_tokens").select("token").eq("name", "send-campaign").maybeSingle();
      isCron = !!tokenRow?.token && tokenRow.token === presentedToken;
      if (!isCron) return unauthorized("Invalid scheduled-send token.");
    }

    let user: { id: string; email?: string | null } | null = null;

    if (!isCron) {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) return unauthorized("Your session has expired. Please sign in again.");

      const supabaseUser = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        { global: { headers: { Authorization: authHeader } } },
      );
      const { data: { user: authUser }, error: authErr } = await supabaseUser.auth.getUser();
      if (authErr || !authUser) return unauthorized("Your session has expired. Please sign in again.");
      user = authUser;

      const { data: role } = await supabaseUser
        .from("user_roles").select("role")
        .eq("user_id", authUser.id).eq("role", "admin").maybeSingle();
      if (!role) {
        return new Response(JSON.stringify({ error: "Admin access required" }), {
          status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }




    const body = await req.json();
    const segment: Segment = body.segment;
    const testEmail: string | undefined = body.testEmail;
    const previewOnly: boolean = !!body.previewOnly;
    const countOnly: boolean = !!body.countOnly;
    const preflightOnly: boolean = !!body.preflightOnly;
    const location: string = (segment === HUDSON_NEW_YEAR_SEGMENT ? "Hudson" : undefined) || fallVideoLocation(segment) || earlyLocation(segment) || (typeof body.location === "string" ? body.location : "all");

    if (!Object.keys(CAMPAIGN_KEYS).includes(segment)) throw new Error("Invalid segment");
    if (location !== "all" && location !== "unknown" && !LOCATION_KEYS.includes(location)) {
      throw new Error("Invalid location");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const onlyEmails: string[] = Array.isArray(body.onlyEmails)
      ? body.onlyEmails.map((e: string) => String(e).toLowerCase().trim())
      : [];

    const all = await loadRecipients(supabase, segment);
    let recipients =
      location === "all" ? all
      : location === "unknown" ? all.filter((r) => !r.location)
      : all.filter((r) => r.location === location);
    // Gary White (accompanist, home location Hudson) must be on every Saint-Hubert mailing
    if (!isOutreach(segment) && !fallVideoLocation(segment) && !earlyLocation(segment) && (location === "Saint-Hubert" || segment === "showcase-week-saint-hubert") && !recipients.some((r) => r.email.toLowerCase() === GARY_WHITE_EMAIL)) {
      const { data: gary } = await supabase
        .from("members")
        .select("email, first_name, last_name, crm_tags")
        .ilike("email", GARY_WHITE_EMAIL)
        .maybeSingle();
      const garyTags = Array.isArray(gary?.crm_tags) ? gary.crm_tags : [];
      if (gary?.email && !garyTags.includes("no-email")) {
        recipients.push({
          email: String(gary.email).toLowerCase(),
          first_name: gary.first_name || "Gary",
          last_name: gary.last_name || "White",
          location: "Saint-Hubert",
        });
      }
    }
    if (onlyEmails.length) recipients = recipients.filter((r) => onlyEmails.includes(r.email.toLowerCase()));
    recipients = recipients.filter((r) => !NEVER_EMAIL.has(String(r.email || "").toLowerCase().trim()));


    if (countOnly) {
      const byLocation: Record<string, number> = { unknown: 0 };
      for (const k of LOCATION_KEYS) byLocation[k] = 0;
      for (const r of all) byLocation[r.location || "unknown"]++;

      // How many would ACTUALLY receive an email (already-sent + conflicting first-night sends removed)
      const skip = await loadAlreadySent(supabase, segment);
      const fresh = all.filter((r) => !skip.has(r.email));
      const newByLocation: Record<string, number> = { unknown: 0 };
      for (const k of LOCATION_KEYS) newByLocation[k] = 0;
      for (const r of fresh) newByLocation[r.location || "unknown"]++;

      return new Response(JSON.stringify({
        count: recipients.length, total: all.length, byLocation,
        newTotal: fresh.length, newByLocation,
      }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }


    const showcaseFiles = segment === SHOWCASE_SEGMENT
      ? await loadShowcaseInvitations(supabase, previewOnly || testEmail
        ? [location !== "all" && location !== "unknown" ? location : "Montreal"]
        : recipients.map((r) => r.location))
      : {};

    if (previewOnly) {
      const fallback: Recipient = {
        email: "sample@example.com", first_name: "Sample", last_name: "Singer",
        location: location !== "all" && location !== "unknown" ? location : "Montreal",
      };
      const unsubscribe = isOutreach(segment) ? await outreachUnsubscribe(fallback.email) : undefined;
      const { subject, html } = renderEmail(segment, fallback, showcaseFiles[fallback.location], unsubscribe);
      return new Response(JSON.stringify({ subject, html, count: recipients.length, attachments: showcaseFiles[fallback.location] || [] }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");
    const resend = new Resend(resendKey);

    if (testEmail) {
      const requestedTestEmail = String(testEmail).trim().toLowerCase();
      const signedInEmail = String(user?.email || "").trim().toLowerCase();
      if (requestedTestEmail !== TEST_RECIPIENT || signedInEmail !== TEST_RECIPIENT) {
        return new Response(JSON.stringify({ error: `Test emails are locked to ${TEST_RECIPIENT}` }), {
          status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const testRecipient: Recipient = {
        email: TEST_RECIPIENT, first_name: "Ailsa", last_name: "Pehi",
        location: location !== "all" && location !== "unknown" ? location : "Montreal",
      };
      const unsubscribe = isOutreach(segment) ? await outreachUnsubscribe(testRecipient.email) : undefined;
      const { subject, html } = renderEmail(segment, testRecipient, showcaseFiles[testRecipient.location], unsubscribe);
      const testResult = await resend.emails.send({
        from: "Club Choir <noreply@clubchoir.ca>",
        to: [TEST_RECIPIENT],
        subject: `[TEST] ${subject}`,
        html,
        ...(unsubscribe ? { headers: unsubscribeHeaders(unsubscribe.header) } : {}),
        attachments: (showcaseFiles[testRecipient.location] || []).map((inv) => ({ filename: inv.file_name, path: inv.url })),
      });
      if (testResult.error) throw new Error(testResult.error.message);
      return new Response(JSON.stringify({ ok: true, sentTo: TEST_RECIPIENT }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const key = CAMPAIGN_KEYS[segment];
    const skipIfAlreadySent: boolean = !!body.skipIfAlreadySent;
    // For targeted one-off sends (e.g. admin confirms a payment), only suppress a
    // duplicate of THIS campaign — a prior guest/unpaid email must not block it.
    const targeted = onlyEmails.length > 0;
    const alreadySent = await loadAlreadySent(supabase, segment, targeted);

    const toSendBase = (targeted && !skipIfAlreadySent && segment !== HUDSON_NEW_YEAR_SEGMENT && !fallVideoLocation(segment))
      ? recipients
      : recipients.filter((r) => !alreadySent.has(r.email));

    // The admin may remove individual people from the reviewed list; the same
    // exclusions must accompany both the preflight and the send so the
    // fingerprint check still protects the final recipient list.
    const excludeSet = new Set<string>(
      (Array.isArray(body.excludeEmails) ? body.excludeEmails : [])
        .filter((e: unknown) => typeof e === "string")
        .map((e: string) => e.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 5000),
    );
    const toSend = excludeSet.size
      ? toSendBase.filter((r) => !excludeSet.has(String(r.email).toLowerCase()))
      : toSendBase;

    const preflight = await buildPreflight(segment, location, toSend);
    if (preflightOnly) {
      return new Response(JSON.stringify({
        campaignKey: key, segment, location,
        count: preflight.manifest.length,
        manifest: preflight.manifest,
        issues: preflight.issues,
        fingerprint: preflight.fingerprint,
      }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Drafts can be previewed, counted and reviewed, but never delivered.
    if (OUTREACH_DRAFTS.includes(segment)) {
      return new Response(JSON.stringify({
        error: "This campaign is a draft. Sending is held until Ailsa approves it.",
      }), {
        status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (preflight.issues.length) {
      return new Response(JSON.stringify({
        error: "Send blocked: recipient verification failed",
        issues: preflight.issues,
      }), {
        status: 409, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Scheduled sends can't review a manifest first, so they pin the exact campaign
    // version instead: if the campaign content/key changed, the job refuses to send.
    if (isCron) {
      if (typeof body.expectCampaignKey !== "string" || body.expectCampaignKey !== key) {
        return new Response(JSON.stringify({
          error: "Scheduled send blocked: this campaign changed since the schedule was created.",
        }), {
          status: 409, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    } else {
      const expectedFingerprint = typeof body.preflightFingerprint === "string" ? body.preflightFingerprint : "";
      const expectedCount = Number(body.preflightCount);
      if (!expectedFingerprint || expectedFingerprint !== preflight.fingerprint ||
          !Number.isInteger(expectedCount) || expectedCount !== preflight.manifest.length) {
        return new Response(JSON.stringify({
          error: "Send blocked: the recipient list was not verified or changed after review. Run preflight again.",
        }), {
          status: 409, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }



    const results: { success: string[]; failed: string[]; skipped: number } = {
      success: [], failed: [], skipped: recipients.length - toSend.length,
    };

    const apologyNote: boolean = !!body.apologyNote;
    const APOLOGY_HTML = `
    <div style="background:#fdf2f8;border:1px solid #f9a8d4;border-radius:10px;padding:16px 18px;margin:0 0 22px;">
      <p style="${P} margin-top:0;">Sorry — we mistakenly sent you a test message. Apologies for the confusion! Here is the correct information for your first-night try-out. See you next week!</p>
      <p style="${P} margin-bottom:0;color:#555;">Désolée — nous vous avons envoyé un message test par erreur. Désolée pour la confusion! Voici les bonnes informations pour votre première soirée d'essai. À la semaine prochaine!</p>
    </div>`;

    // Always paced: parallel batches tripped the provider's 10-per-second limit.
    const pacedSend = true;
    const batchSize = pacedSend ? 1 : 5;
    // Stay well under the 150s request limit; the page calls again for the rest
    // (already-sent people are skipped automatically).
    const deadline = Date.now() + 100_000;
    let remaining = 0;
    for (let i = 0; i < toSend.length; i += batchSize) {
      if (Date.now() > deadline) { remaining = toSend.length - i; break; }
      const batch = toSend.slice(i, i + batchSize);
      await Promise.all(batch.map(async (r) => {
        try {
          if (isOutreach(segment) || segment === HUDSON_NEW_YEAR_SEGMENT || earlyLocation(segment) || fallVideoLocation(segment)) {
            // Payments can arrive while a long send is in progress; recheck before delivery.
            const fresh = await loadRecipients(supabase, segment);
            if (!fresh.some(person => person.email === r.email)) { results.skipped++; return; }
          }
          const unsubscribe = isOutreach(segment) ? await outreachUnsubscribe(r.email) : undefined;
          const { subject, html: baseHtml } = renderEmail(segment, r, showcaseFiles[r.location], unsubscribe);
          const html = apologyNote
            ? baseHtml.replace("<p style=", `${APOLOGY_HTML}<p style=`)
            : baseHtml;
          const payload = {
            from: "Club Choir <noreply@clubchoir.ca>",
            reply_to: CONTACT,
            to: [r.email],
            subject,
            html,
            ...(unsubscribe ? { headers: unsubscribeHeaders(unsubscribe.header) } : {}),
            ...(segment === SHOWCASE_SEGMENT ? {
              attachments: (showcaseFiles[r.location] || []).map((inv) => ({ filename: inv.file_name, path: inv.url })),
            } : {}),
          };
          let delivery = await resend.emails.send(payload);
          for (let retry = 0; pacedSend && delivery.error?.name === "rate_limit_exceeded" && retry < 3; retry++) {
            await new Promise((resolve) => setTimeout(resolve, 1500 * (retry + 1)));
            delivery = await resend.emails.send(payload);
          }
          if (delivery.error) throw new Error(delivery.error.message);

          results.success.push(r.email);
          // A retry replaces the earlier failed row (one row per person per campaign).
          await supabase.from("campaign_sends").delete()
            .eq("campaign_key", key).ilike("recipient_email", r.email).eq("status", "failed");
          await supabase.from("campaign_sends").insert({
            campaign_key: key, segment, recipient_email: r.email, subject, status: "sent",
          });
        } catch (err: any) {
          results.failed.push(r.email);
          await supabase.from("campaign_sends").insert({
            campaign_key: key, segment, recipient_email: r.email,
            subject: "(failed)", status: "failed",
            error: String(err?.message || err).slice(0, 500),
          });
        }
      }));
      await new Promise((res) => setTimeout(res, pacedSend ? 650 : 350));
    }

    return new Response(JSON.stringify({ ...results, remaining }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (e: any) {
    console.error("send-campaign err:", e);
    return new Response(JSON.stringify({ error: e?.message || "Unknown error" }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
