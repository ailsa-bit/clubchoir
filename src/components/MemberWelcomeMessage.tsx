import { MONTREAL_SCHEDULE_NOTE, SESSION_SONGS } from "@/data/currentSession";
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

const DEFAULT_TITLE = { en: "Showcase Week — A Note from Ailsa", fr: "Semaine des concerts — Un mot d'Ailsa" };

const REVIEW_URL = "https://g.page/r/CU1hiLJTYmtXEAE/review";

const PLAYLIST_URL = "https://youtube.com/playlist?list=PLRCosHNTvops&si=2TDdHamGWowrP-_t";

const DEFAULT_MESSAGE = {
  en: `Hello wonderful singers!

Showcase week is here — and before anything else, I just want to say thank you. We have worked so hard together this session. We have learned how to sing in unison, in harmony, and how to hold our own part while someone else sings a rhythmic part beside us. You have pushed yourselves beyond what you thought was possible — and we did it together. This week is the product of all that hard work, and next week we get to share it with our friends and family. You should all be so proud.

Whether this is your first Club Choir experience or your fourth, you are — and forever will be — part of the Club Choir family. You have all made this a successful and fun Club Choir session, and I could not be prouder of what we have created together. Now comes the best part: sharing it.

Our concerts are free, and your friends and family are warmly invited — please remind them, life gets busy and people appreciate a friendly nudge.

Montreal — Monday, December 7
Hudson — Tuesday, December 8
Saint-Hubert — Wednesday, December 9
Pointe-Claire — Thursday, December 10

I will be at the venue from 5:00 PM, and our full dress rehearsal starts at 5:30 PM, so please arrive in time to be ready for 5:30. Friends and family start arriving at 6:30 PM, the show begins at 7:00 PM sharp, and around 6:50 PM I will gather everyone in the waiting area before we walk on stage.

Dark bottoms, a solid colour top (black, white, or grey are all fine), no patterns, and please, no fragrance at all on show night. Wear or bring comfortable shoes — we will be standing for a while. Water bottles are welcome, just pop yours into a plastic container, and do not forget your glasses if you need them. If you are introducing a song, please bring your printed introduction sheet. Phones on silent during the show, please.

We are collecting non-perishable items, including pharmaceutical items, to donate locally, so please bring something if you can.

And we close the night with Jingle Bell Rock, with the audience singing along. Smile, lift your head from your binder every once in a while, and make a little eye contact with the audience. We want to see your beautiful faces, and we do not want anything blocking your voice.

Thank you for a wonderful session. See you at the showcase!`,
  fr: `Bonjour merveilleux choristes !

La semaine des concerts est arrivée — et avant toute chose, je veux simplement vous dire merci. Nous avons travaillé si fort ensemble cette session. Nous avons appris à chanter à l’unisson, en harmonie, et à tenir notre propre partie pendant qu’une autre voix chante un rythme à côté de nous. Vous vous êtes dépassés au-delà de ce que vous croyiez possible — et nous l’avons fait ensemble. Cette semaine est le fruit de tout ce travail, et la semaine prochaine, nous pourrons le partager avec nos amis et nos familles. Vous pouvez toutes et tous être si fiers.

Que ce soit votre première expérience Club Choir ou votre quatrième, vous faites partie — et vous ferez toujours partie — de la famille Club Choir. Vous avez toutes et tous fait de cette session un succès et un moment de pur plaisir, et je ne pourrais pas être plus fière de ce que nous avons créé ensemble. Maintenant, le meilleur reste à venir : le partager.

Nos concerts sont gratuits, et vos amis et votre famille sont chaleureusement invités — pensez à le leur rappeler : la vie est occupée et un petit rappel amical est toujours apprécié.

Montréal — lundi 7 décembre
Hudson — mardi 8 décembre
Saint-Hubert — mercredi 9 décembre
Pointe-Claire — jeudi 10 décembre

Je serai sur place dès 17 h, et notre répétition générale complète commence à 17 h 30 : arrivez donc à temps pour être prêts à 17 h 30. Les amis et la famille commencent à arriver à 18 h 30, le spectacle commence à 19 h précises, et vers 18 h 50, je rassemblerai tout le monde dans l'espace d'attente avant notre entrée sur scène.

Un bas foncé, un haut de couleur unie (noir, blanc ou gris, c'est parfait), sans motifs, et s'il vous plaît, aucun parfum le soir du spectacle. Portez ou apportez des chaussures confortables — nous serons debout un bon moment. Les bouteilles d'eau sont les bienvenues : placez simplement la vôtre dans un contenant en plastique, et n'oubliez pas vos lunettes si vous en avez besoin. Si vous présentez une chanson, apportez votre feuille de présentation imprimée. Téléphones en mode silencieux pendant le spectacle, s'il vous plaît.

Nous recueillons des articles non périssables, y compris des produits pharmaceutiques, pour les donner localement. Apportez quelque chose si vous le pouvez.

Et nous terminons la soirée avec Jingle Bell Rock, avec le public qui chante avec nous. Souriez, levez la tête de votre cartable de temps en temps et regardez un peu le public dans les yeux. Nous voulons voir vos beaux visages, et nous ne voulons rien qui bloque votre voix.

Merci pour cette belle session. À très bientôt au concert !`,
};

type WeekItem = { label?: string; text: string };
type WeekSection = { heading: string; intro?: string; items: WeekItem[] };

const SESSION_OVERVIEW: { title: string; sections: WeekSection[] } = {
  title: "Winter/Spring 2027 🎶",
  sections: [
    {
      heading: "The session",
      items: [
        { label: "Session starts:", text: "February 2027 — consult your location for the starting date" },
        { label: "Rehearsals:", text: "13 rehearsals, 7:00 to 8:30 PM" },
        { label: "Showcase:", text: "Week of May 17, 2027 — consult your location for your showcase night" },
        { label: "Montreal —", text: "Mondays, Kensington Presbyterian Church, 6225 Ave. Godfrey (Kensington Hall)" },
        { label: "Hudson —", text: "Tuesdays, Hudson Legion, 56 Beach Road" },
        { label: "Saint-Hubert —", text: "Wednesdays, St-Gabriel Catholic Church, 5070 Rue Gilbert" },
        { label: "Pointe-Claire —", text: "Thursdays, Valois United Church, 70 Av. Belmont" },
      ],
    },
    {
      heading: "Song list",
      intro: MONTREAL_SCHEDULE_NOTE,
      items: [
        ...SESSION_SONGS.map((s) => ({ label: `Week ${s.week}:`, text: s.artist ? `${s.title}, ${s.artist}` : s.title })),
        { label: "Weeks 11, 12 and 13:", text: "Review weeks" },
        { label: "Week 14:", text: "Show night" },
      ],
    },
  ],
};
// Keep the existing overview; translate the location-specific start and showcase guidance.
const SONG_OF_WEEK: Record<"en" | "fr", { title: string; sections: WeekSection[] }> = {
  en: SESSION_OVERVIEW,
  fr: {
    ...SESSION_OVERVIEW,
    sections: SESSION_OVERVIEW.sections.map((section) => ({
      ...section,
      items: section.items.map((item) => item.label === "Session starts:"
        ? { label: "Début de la session :", text: "Février 2027 — consultez votre lieu pour la date de début" }
        : item.label === "Showcase:"
          ? { label: "Concert :", text: "Semaine du 17 mai 2027 — consultez votre lieu pour connaître votre soirée de concert" }
          : item),
    })),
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

  const ailsaTitle = language === "fr" && announcement?.title === DEFAULT_TITLE.en
    ? DEFAULT_TITLE.fr
    : announcement?.title || DEFAULT_TITLE[language];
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
