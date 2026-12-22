import { MONTREAL_SCHEDULE_NOTE, SESSION_SONGS } from "@/data/currentSession";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdmin } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { PenLine, Save, X, CalendarDays, Music, Star } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type Announcement = Database["public"]["Tables"]["weekly_announcements"]["Row"];

const DEFAULT_TITLE = { en: "This Session at Choir", fr: "Cette session au chœur" };
const HOW_WE_LEARN_LINE = {
  en: "Here's how choir works, and what to expect this session.",
  fr: "Voici comment fonctionne la chorale et ce à quoi vous attendre cette session.",
};

const REVIEW_URL = "https://g.page/r/CU1hiLJTYmtXEAE/review";

const DEFAULT_MESSAGE = {
  en: `Welcome back, or welcome to Club Choir! Thank you so much for joining us this session. We're so glad you're here, and we can't wait to sing with you.

Here's how choir works, and what to expect this session.

Come a little early. Rehearsals run from 7:00 to 8:30 PM. If you're new, you'll collect your binder, and everyone will collect the lyrics for our first song. Lyric sheets are handed out every week at practice, so you'll always have what you need in your hands.

We learn one song a night for the first ten weeks. That's it, one song, one night, and by the end you'll know all ten. Resources to help you practise are uploaded weekly, always the week before we learn a song, and new resources go up on Fridays.

Bring water. Bring your glasses. We learn all of our songs from a screen at the front of the room, and every arrangement is written so all voices can sing it. We'll explain how to navigate the arrangement as we learn it together, so don't worry if it looks like a puzzle at first.

Once you're a member, you belong to all four locations. If you miss your night or need to catch a song on a different evening, just visit another location. Check the schedule for dates and songs.

We end our session with a showcase for friends and family.

And bring a friend! You're always welcome to invite a neighbour, a sister or a mother, a father or a brother. Club Choir is open to the whole community, and the most important thing is to have fun and enjoy singing together.

If you have any questions, just email me at ailsa@clubchoir.ca.

Let's sing!`,
  fr: `Bon retour parmi nous, ou bienvenue au Club Choir ! Merci infiniment de vous joindre à nous cette session. Nous sommes si heureux de vous accueillir et nous avons tellement hâte de chanter avec vous.

Voici comment fonctionne la chorale et ce à quoi vous attendre cette session.

Arrivez un peu en avance. Les répétitions ont lieu de 19 h à 20 h 30. Si vous êtes un nouveau membre, vous recevrez votre cartable, et tout le monde recevra les paroles de notre première chanson. Les feuilles de paroles sont distribuées chaque semaine à la répétition, afin que vous ayez toujours ce qu’il vous faut entre les mains.

Nous apprenons une chanson par soirée pendant les dix premières semaines. C’est aussi simple que cela : une chanson, une soirée, et à la fin, vous connaîtrez les dix chansons. Des ressources pour vous aider à pratiquer sont ajoutées chaque semaine, toujours la semaine précédant l’apprentissage d’une chanson, et les nouvelles ressources sont publiées le vendredi.

Apportez de l’eau. Apportez vos lunettes. Nous apprenons toutes nos chansons à partir d’un écran à l’avant de la salle, et chaque arrangement est écrit pour que toutes les voix puissent le chanter. Nous vous expliquerons comment vous repérer dans l’arrangement pendant que nous l’apprenons ensemble, alors ne vous inquiétez pas si cela ressemble à un casse-tête au début.

Lorsque vous êtes membre, vous faites partie des quatre lieux. Si vous manquez votre soirée ou souhaitez rattraper une chanson un autre soir, visitez simplement un autre lieu. Consultez l’horaire pour connaître les dates et les chansons.

Nous terminons notre session avec un spectacle pour les amis et la famille.

Et amenez un ami ! Vous pouvez toujours inviter un voisin, une sœur ou une mère, un père ou un frère. Le Club Choir est ouvert à toute la communauté, et le plus important est de s’amuser et de prendre plaisir à chanter ensemble.

Si vous avez des questions, écrivez-moi simplement à ailsa@clubchoir.ca.

Chantons !`,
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
              {ailsaBody.split("\n").map((line, index, lines) => (
                <Fragment key={`${index}-${line}`}>
                  {line.trim() === HOW_WE_LEARN_LINE[language] ? (
                    <Link
                      to="/how-we-learn"
                      className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:text-primary/80"
                    >
                      {line.trim()}
                    </Link>
                  ) : line}
                  {index < lines.length - 1 ? "\n" : null}
                </Fragment>
              ))}
            </div>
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
