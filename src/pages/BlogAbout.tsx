import { ArrowLeft, Guitar, Music2 } from "lucide-react";
import { Link } from "react-router-dom";
import PageMeta from "@/components/PageMeta";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  en: {
    metaTitle: "Tra-la-la | A note from Ailsa",
    metaDescription: "Songs that stay with us, the science of why they stick, and stories of family, community and singing together. A weekly read from Ailsa.",
    eyebrow: "A note from Ailsa",
    back: "Back to Tra-la-la",
    opening: "You know the song you haven’t heard in forty years, and you still know every word? That’s what this place is about.",
    paragraphs: [
      "Each week, I’ll follow a song, a story, or a little piece of the science behind why music stays with us.",
      "There’ll be family favourites, voices coming together, and the people we meet along the way. Songs passed down, sung in the car, or shared across a room.",
      "A bit of memory, a bit of discovery, and plenty to sing about. See you here next week.",
    ],
  },
  fr: {
    metaTitle: "Tra-la-la | Un mot d’Ailsa",
    metaDescription: "Les chansons qui nous restent en tête, la science qui l’explique et des histoires de famille, de communauté et de chant ensemble. Chaque semaine, avec Ailsa.",
    eyebrow: "Un mot d’Ailsa",
    back: "Retour à Tra-la-la",
    opening: "Vous connaissez cette chanson que vous n’avez pas entendue depuis quarante ans, mais dont vous savez encore toutes les paroles ? C’est de ça qu’il est question ici.",
    paragraphs: [
      "Chaque semaine, je suivrai une chanson, une histoire ou un petit bout de la science qui explique pourquoi la musique reste avec nous.",
      "Il y aura les chansons préférées de la famille, des voix qui se retrouvent et les gens qu’on rencontre en chemin. Des chansons transmises, chantées en voiture ou partagées dans une salle.",
      "Un peu de mémoire, un peu de découverte et de quoi chanter. On se retrouve ici la semaine prochaine.",
    ],
  },
};

const BlogAbout = () => {
  const { language } = useLanguage();
  const text = copy[language];

  return (
    <div className="px-5 py-8 sm:py-12 md:py-16">
      <PageMeta
        title={text.metaTitle}
        description={text.metaDescription}
        path="/tra-la-la/about"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "Tra-la-la",
          description: text.metaDescription,
          url: "https://clubchoir.ca/tra-la-la/about",
          inLanguage: language === "fr" ? "fr-CA" : "en-CA",
          about: {
            "@type": "Blog",
            name: "Tra-la-la",
            url: "https://clubchoir.ca/tra-la-la",
          },
        }}
      />

      <div className="mx-auto max-w-3xl">
        <Link to="/tra-la-la" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {text.back}
        </Link>

        <article className="mt-10 sm:mt-14">
          <header className="border-b border-border pb-8 sm:pb-10">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{text.eyebrow}</p>
            <div className="flex items-center justify-between gap-5">
              <h1 className="font-heading text-5xl font-bold leading-tight tracking-tight text-foreground sm:text-7xl">Tra-la-la</h1>
              <Music2 className="h-10 w-10 shrink-0 text-primary sm:h-14 sm:w-14" strokeWidth={1} aria-hidden="true" />
            </div>
          </header>

          <div className="max-w-2xl py-9 sm:py-12">
            <p className="font-heading text-2xl font-medium leading-relaxed text-foreground sm:text-3xl sm:leading-relaxed">{text.opening}</p>
            <div className="mt-8 space-y-6 text-lg leading-8 text-foreground sm:mt-10 sm:text-xl sm:leading-9">
              {text.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>

          <footer className="flex items-center justify-between gap-6 border-t border-border py-7 sm:py-9">
            <div>
              <p className="font-heading text-2xl font-semibold text-foreground">Tra-la-la,</p>
              <p className="mt-1 text-lg text-foreground">Ailsa</p>
            </div>
            <Guitar className="h-14 w-14 shrink-0 text-muted-foreground sm:h-16 sm:w-16" strokeWidth={1} aria-hidden="true" />
          </footer>
        </article>
      </div>
    </div>
  );
};

export default BlogAbout;
