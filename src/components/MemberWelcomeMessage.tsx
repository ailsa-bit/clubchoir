import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdmin } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { PenLine, Save, X, CalendarDays, Music, Star } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type Announcement = Database["public"]["Tables"]["weekly_announcements"]["Row"];

const DEFAULT_TITLE = { en: "Week 8 — A Note from Ailsa 🎶", fr: "Semaine 8 — Un mot d'Ailsa 🎶" };

const REVIEW_URL = "https://g.page/r/CU1hiLJTYmtXEAE/review";

const PLAYLIST_URL = "https://youtube.com/playlist?list=PLRCosHNTvops&si=2TDdHamGWowrP-_t";

const DEFAULT_MESSAGE = {
  en: `Hello choir family! 🌟

This week we're taking on a BIG one: "J'entends frapper" — and it's going to be SO much fun! This one needs lots of energy and lots of focus, so bring your full voice and your best rock-'n'-roll spirit. Let's knock the roof off! 🥁

Big news: I'm preparing the invitation for each of our shows! It will come in a format you can easily share with friends and family by text and email. I'll send the email with the attachments this Sunday, so make sure you check your inbox — I'll also add a copy to the portal so you can download it anytime.

Let's sing, let's shine, and let's bring the energy!

Tra-la-la,
Ailsa 🎤✨`,
  fr: `Bonjour ma chorale ! 🌟

Cette semaine, on attaque un GROS morceau : « J'entends frapper » — et ça va être tellement le fun ! Il nous faut beaucoup d'énergie et beaucoup de concentration, alors apportez votre voix au complet et votre meilleur esprit rock. Faisons vibrer la maison ! 🥁

Grande nouvelle : je prépare l'invitation pour chacun de nos spectacles ! Elle sera dans un format facile à partager avec vos amis et votre famille par texto et par courriel. Je vous enverrai le courriel avec les pièces jointes ce dimanche, alors pensez à vérifier votre boîte de réception — une copie sera aussi disponible sur le portail pour téléchargement en tout temps.

Chantons, brillons, et apportons l'énergie !

Tra-la-la,
Ailsa 🎤✨`,
};

type WeekItem = { label?: string; text: string };
type WeekSection = { heading: string; intro?: string; items: WeekItem[] };

const SONG_OF_WEEK: Record<"en" | "fr", { title: string; sections: WeekSection[] }> = {
  en: {
    title: "Week 12 – Review Week 2 🎶",
    sections: [
      {
        heading: "This week in rehearsal",
        items: [
          { text: "We pick up where we left off on the concert list and finish reviewing the rest of the songs." },
          { text: "We practise walking on, placement on stage, binder hold and page transitions." },
          { text: "Review weeks are closed to guests, so we can focus and get ready for show night." },
        ],
      },
      {
        heading: "Please bring your binder, ready to go",
        items: [
          { label: "All ten songs, in showcase order.", text: "Please have your binder in order before you arrive, so we do not lose rehearsal time sorting pages." },
          { label: "No screens.", text: "We sing from our binders in review weeks, just as we will on show night." },
          { label: "Highlight your part.", text: "Mark your Pink or Blue part so you can find it quickly." },
          { label: "Glasses and water.", text: "Bring your glasses if you need them, and a water bottle." },
        ],
      },
      {
        heading: "Rehearsal reminders from Week 1",
        items: [
          { label: "Listen up front.", text: "Please keep chatting to a minimum during rehearsal, so everyone can hear the notes and instructions." },
          { label: "Look up and smile.", text: "Lift your eyes from the binder as often as you can. Our audience wants to see your faces, not the tops of your binders." },
          { label: "Sing out.", text: "This is our chance to sing the songs at full voice and settle anything that still feels unsure. If something is not clear, please ask." },
        ],
      },
      {
        heading: "Show night reminders",
        intro: "Our showcases are December 7 to 10. A few details to keep in mind:",
        items: [
          { label: "Dress rehearsal at 5:30 PM.", text: "Please arrive in time for the full dress rehearsal at 5:30 PM on your showcase night." },
          { label: "Guests arrive at 6:30 PM.", text: "The show starts at 7:00 PM sharp, admission is free, and no reservation is needed." },
          { label: "What to wear:", text: "dark bottoms of any type, and a solid colour top. Black, white and grey count as solid colours. No patterns, please." },
          { label: "No fragrances, please.", text: "Many singers are sensitive to scent, on rehearsal nights and on show night." },
          { label: "Water:", text: "water bottles are welcome, kept in a plastic container." },
          { label: "Food collection:", text: "we will be collecting non-perishable items, including pharmaceutical items, to be donated locally in each area. Thank you for anything you and your guests can bring." },
        ],
      },
    ],
  },
  fr: {
    title: "Semaine 12 – Semaine de révision 2 🎶",
    sections: [
      {
        heading: "Cette semaine en répétition",
        items: [
          { text: "Nous reprenons là où nous nous sommes arrêtés dans la liste du concert et terminons la révision du reste des chansons." },
          { text: "Nous pratiquons l'entrée sur scène, les places sur scène, la tenue du cartable et les tournes de pages." },
          { text: "Les semaines de révision sont fermées aux invités, pour que nous puissions nous concentrer et nous préparer pour le soir du spectacle." },
        ],
      },
      {
        heading: "Apportez votre cartable, prêt à utiliser",
        items: [
          { label: "Les dix chansons, dans l'ordre du spectacle.", text: "Veuillez mettre votre cartable en ordre avant d'arriver, pour ne pas perdre de temps de répétition à trier les pages." },
          { label: "Pas d'écran.", text: "Pendant les semaines de révision, nous chantons à partir de nos cartables, comme nous le ferons le soir du spectacle." },
          { label: "Surlignez votre partie.", text: "Marquez votre partie Rose ou Bleu pour la retrouver rapidement." },
          { label: "Lunettes et eau.", text: "Apportez vos lunettes si vous en avez besoin, et une bouteille d'eau." },
        ],
      },
      {
        heading: "Rappels de répétition de la semaine 1",
        items: [
          { label: "Écoutez bien.", text: "Veuillez limiter les conversations pendant la répétition, pour que tout le monde puisse entendre les notes et les consignes." },
          { label: "Levez les yeux et souriez.", text: "Levez les yeux de votre cartable aussi souvent que possible. Notre public veut voir vos visages, pas le dessus de vos cartables." },
          { label: "Chantez à pleine voix.", text: "C'est notre chance de chanter les chansons à pleine voix et de régler tout ce qui semble encore incertain. Si quelque chose n'est pas clair, n'hésitez pas à demander." },
        ],
      },
      {
        heading: "Rappels pour le soir du spectacle",
        intro: "Nos spectacles ont lieu du 7 au 10 décembre. Quelques détails à garder en tête :",
        items: [
          { label: "Répétition générale à 17 h 30.", text: "Veuillez arriver à temps pour la répétition générale complète à 17 h 30 le soir de votre spectacle." },
          { label: "Les invités arrivent à 18 h 30.", text: "Le spectacle commence à 19 h précises, l'entrée est gratuite et aucune réservation n'est nécessaire." },
          { label: "Tenue :", text: "un bas foncé de votre choix et un haut de couleur unie. Le noir, le blanc et le gris comptent comme des couleurs unies. Pas de motifs, s'il vous plaît." },
          { label: "Pas de parfum, s'il vous plaît.", text: "Plusieurs choristes sont sensibles aux odeurs, lors des répétitions comme le soir du spectacle." },
          { label: "Eau :", text: "les bouteilles d'eau sont les bienvenues, rangées dans un contenant en plastique." },
          { label: "Collecte de denrées :", text: "nous recueillerons des articles non périssables, y compris des produits pharmaceutiques, qui seront donnés localement dans chaque région. Merci pour tout ce que vous et vos invités pourrez apporter." },
        ],
      },
    ],
  },
};

const SECTION_TITLES = {
  ailsa: { en: "A Note from Ailsa 🎶", fr: "Un mot d'Ailsa 🎶" },
};

const formatDateInput = (d: string) => d.split("T")[0];

export function MemberWelcomeMessage({ belowSong }: { belowSong?: ReactNode } = {}) {
  const { language } = useLanguage();
  const { isAdmin } = useAdmin();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: "",
    message_en: DEFAULT_MESSAGE.en,
    message_fr: DEFAULT_MESSAGE.fr,
    active_from: new Date().toISOString().split("T")[0],
  });

  const fetchLatest = async () => {
    const { data, error } = await supabase
      .from("weekly_announcements")
      .select("*")
      .lte("active_from", new Date().toISOString())
      .order("active_from", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!error) {
      setAnnouncement(data);
      if (data) {
        setForm({
          title: data.title || "",
          message_en: data.message_en,
          message_fr: data.message_fr,
          active_from: formatDateInput(data.active_from),
        });
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLatest();
  }, []);

  const handleSave = async () => {
    if (!form.message_en.trim() || !form.message_fr.trim()) return;
    setLoading(true);
    if (announcement) {
      await supabase
        .from("weekly_announcements")
        .update({
          title: form.title.trim() || null,
          message_en: form.message_en.trim(),
          message_fr: form.message_fr.trim(),
          active_from: form.active_from,
        })
        .eq("id", announcement.id);
    } else {
      await supabase.from("weekly_announcements").insert({
        title: form.title.trim() || null,
        message_en: form.message_en.trim(),
        message_fr: form.message_fr.trim(),
        active_from: form.active_from,
      });
    }
    setEditing(false);
    await fetchLatest();
  };

  const ailsaTitle = announcement?.title || DEFAULT_TITLE[language];
  const ailsaBody = announcement?.[`message_${language}`] || DEFAULT_MESSAGE[language];
  const song = SONG_OF_WEEK[language];

  if (loading && !editing) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 animate-pulse">
        <div className="h-5 w-1/3 bg-muted rounded mb-4" />
        <div className="h-4 w-full bg-muted rounded mb-2" />
        <div className="h-4 w-5/6 bg-muted rounded" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* A Note from Ailsa */}
      <div className="relative rounded-2xl border border-lime/30 bg-lime-light p-6 shadow-sm">
        <div className="flex items-start gap-3 mb-4">
          <div className="rounded-full bg-primary/10 p-2.5 shrink-0">
            <PenLine className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="font-heading font-bold text-xl md:text-2xl text-foreground">{ailsaTitle}</h2>
            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
              <CalendarDays className="w-4 h-4" />
              {announcement
                ? `${language === "fr" ? "Publié le" : "Posted"} ${new Date(announcement.active_from).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", { year: "numeric", month: "long", day: "numeric" })}`
                : language === "fr" ? "Message par défaut" : "Default welcome message"}
            </p>
          </div>
          {isAdmin && !editing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditing(true)}
              className="shrink-0 text-muted-foreground hover:text-foreground"
            >
              <PenLine className="w-4 h-4 mr-1.5" />
              {language === "fr" ? "Modifier" : "Edit"}
            </Button>
          )}
        </div>

        {editing ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">
                {language === "fr" ? "Titre (optionnel)" : "Title (optional)"}
              </label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder={DEFAULT_TITLE.en}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">English message</label>
              <Textarea
                rows={6}
                value={form.message_en}
                onChange={(e) => setForm({ ...form, message_en: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Message français</label>
              <Textarea
                rows={6}
                value={form.message_fr}
                onChange={(e) => setForm({ ...form, message_fr: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">
                {language === "fr" ? "Actif à partir du" : "Active from"}
              </label>
              <Input
                type="date"
                value={form.active_from}
                onChange={(e) => setForm({ ...form, active_from: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <Button onClick={handleSave} disabled={!form.message_en.trim() || !form.message_fr.trim()}>
                <Save className="w-4 h-4 mr-1.5" />
                {language === "fr" ? "Enregistrer" : "Save"}
              </Button>
              <Button variant="outline" onClick={() => { setEditing(false); fetchLatest(); }}>
                <X className="w-4 h-4 mr-1.5" />
                {language === "fr" ? "Annuler" : "Cancel"}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="text-base md:text-lg text-foreground/90 whitespace-pre-line leading-relaxed">
              {ailsaBody}
            </div>
            <Button asChild className="mt-5">
              <a href={PLAYLIST_URL} target="_blank" rel="noopener noreferrer">
                <Music className="mr-2 h-4 w-4" />
                {language === "fr" ? "Ailsa (enregistrements YouTube)" : "Ailsa (YouTube Recordings)"}
              </a>
            </Button>

          </>
        )}
      </div>

      {/* Song of the Week */}
      <div className="rounded-2xl border border-pink/20 bg-pink-light p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-3">
          <div className="rounded-full bg-pink/10 p-2.5 shrink-0">
            <Music className="w-5 h-5 text-pink" />
          </div>
          <h2 className="font-heading font-bold text-xl md:text-2xl text-foreground">{song.title}</h2>
        </div>
        <div className="space-y-5 text-base text-foreground/90 leading-relaxed">
          {song.sections.map((section) => (
            <section key={section.heading}>
              <h3 className="font-heading font-bold text-lg text-foreground mb-2">{section.heading}</h3>
              {section.intro && <p className="mb-2">{section.intro}</p>}
              <ul className="list-disc space-y-1.5 pl-5">
                {section.items.map((item) => (
                  <li key={item.text}>
                    {item.label && <strong className="font-semibold text-foreground">{item.label} </strong>}
                    {item.text}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {belowSong}

      <div className="rounded-xl border border-border bg-card p-6 text-center shadow-sm">
        <Star className="mx-auto mb-2 h-6 w-6 text-primary" />
        <h2 className="font-heading text-xl font-bold text-foreground">{language === "fr" ? "Vous aimez Club Choir ?" : "Enjoying Club Choir?"}</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{language === "fr" ? "Si vous avez un moment, vous pouvez laisser un avis Google en tout temps. Vos mots aident d'autres personnes à découvrir Club Choir. Merci !" : "If you have a moment, you’re welcome to leave a Google review anytime. Your words help more people discover Club Choir. Thank you!"}</p>
        <Button asChild className="mt-4"><a href={REVIEW_URL} target="_blank" rel="noopener noreferrer"><Star className="mr-2 h-4 w-4" />{language === "fr" ? "Laisser un avis Google" : "Leave a Google review"}</a></Button>
      </div>
    </div>
  );
}
