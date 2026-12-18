import { describe, expect, it } from "vitest";
import { buildPaymentReceivedEmail, buildRegistrationEmail, SESSION_LINES } from "../../supabase/functions/_shared/session-emails";

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const all = () => Object.keys(SESSION_LINES).flatMap(location => (["en", "fr"] as const).flatMap(lang => [
  buildRegistrationEmail({ firstName: "Sam", location, isReturning: true, lang }),
  buildPaymentReceivedEmail({ firstName: "Sam", location, isReturning: false, lang }),
]));

describe("Winter/Spring 2027 registration emails", () => {
  it("greets returning and new members differently in both languages", () => {
    const g = (isReturning: boolean, lang: "en" | "fr") => text(buildRegistrationEmail({ firstName: "Sam", location: "Montreal", isReturning, lang }).html);
    expect(g(true, "en")).toContain("Welcome back, Sam! 🎤");
    expect(g(false, "en")).toContain("Welcome to Club Choir, Sam! 🎤");
    expect(g(true, "fr")).toContain("Bon retour, Sam ! 🎤");
    expect(g(false, "fr")).toContain("Bienvenue à Club Choir, Sam ! 🎤");
  });
  it("email 1 carries the session line and e-Transfer instructions", () => {
    const e = buildRegistrationEmail({ firstName: "Sam", location: "Montreal", isReturning: true, lang: "en" });
    const t = text(e.html);
    expect(e.subject).toBe("🎶 Registration received — Montreal (Winter/Spring 2027)");
    expect(t).toContain("Mondays, February 8 – May 17, 2027 · Kensington Presbyterian Church, 6225 Ave. Godfrey, Montréal.");
    expect(t).toContain("A 14-week session, 7:00 to 8:30 PM.");
    expect(t).toContain("Send your $280 e-Transfer — this locks in your spot.");
    expect(t).toContain("Amount: $280.00 CAD");
    expect(t).toContain("Answer: clubchoir (one word, all lowercase)");
    expect(t).not.toMatch(/to be determined|early registration/i);
    const fr = buildRegistrationEmail({ firstName: "Sam", location: "Montreal", isReturning: true, lang: "fr" });
    expect(fr.subject).toBe("🎶 Inscription reçue — Montréal (Hiver/Printemps 2027)");
    expect(text(fr.html)).toContain("Montant : 280,00 $ CA");
  });
  it("email 2 confirms payment with clickable sign-in and create-account links", () => {
    const e = buildPaymentReceivedEmail({ firstName: "Sam", location: "Hudson", isReturning: false, lang: "en" });
    expect(e.subject).toBe("🎶 Payment received — Hudson (Winter/Spring 2027)");
    expect(text(e.html)).toContain("We've received your $280 payment — your spot in Hudson is confirmed.");
    expect(text(e.html)).toContain("Tuesdays, February 16 – May 18, 2027 · Hudson Legion, 56 Beach Road, Hudson — a 14-week session, 7:00 to 8:30 PM.");
    expect(e.html).toContain('<a href="https://clubchoir.ca/login"');
    expect(e.html).toContain('<a href="https://clubchoir.ca/login?signup=1"');
    const fr = buildPaymentReceivedEmail({ firstName: "Sam", location: "Pointe-Claire", isReturning: true, lang: "fr" });
    expect(fr.subject).toBe("🎶 Paiement reçu — Pointe-Claire (Hiver/Printemps 2027)");
    expect(text(fr.html)).toContain("Votre session : jeudis, 18 février – 20 mai 2027 · Valois United Church, 70, avenue Belmont, Pointe-Claire — une session de 14 semaines, de 19 h à 20 h 30.");
  });
  it("email 2 is sent in both languages when the registration language is unknown", () => {
    const t = text(buildPaymentReceivedEmail({ firstName: "Sam", location: "Saint-Hubert", isReturning: true, lang: null }).html);
    expect(t).toContain("Welcome back, Sam!");
    expect(t).toContain("Bon retour, Sam !");
  });
  it("never mentions the showcase, a song title, Easter Monday or the app", () => {
    for (const e of all()) expect(text(e.html)).not.toMatch(/showcase|spectacle|easter|pâques|california|\bapp\b|\bappli/i);
  });
});
