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
      "This is for the people who hum in the car and catch themselves. For the ones who were told once, a long time ago, that they couldn’t sing, and believed it. For the ones who didn’t grow up with music in the house, or never learned it at school, and always wondered if they’d missed their chance.",
      "You haven’t. Music was never only for the people who studied it. It belongs to anyone who wants a part of it, wherever you are, whatever your level, however far along you are.",
      "We sing together, learn together, laugh together. That’s what this place is. Each week, one small thing: a song, a story, a bit of science, something to try.",
      "If you love music, especially singing, and you want to share that with other people, you have a place here. Especially if you never felt like you belonged anywhere musical before.",
    ],
  },
  fr: {
    metaTitle: "Tra-la-la | Un mot d’Ailsa",
    metaDescription: "Les chansons qui nous restent en tête, la science qui l’explique et des histoires de famille, de communauté et de chant ensemble. Chaque semaine, avec Ailsa.",
    eyebrow: "Un mot d’Ailsa",
    back: "Retour à Tra-la-la",
    opening: "Vous connaissez cette chanson que vous n’avez pas entendue depuis quarante ans, mais dont vous savez encore toutes les paroles ? C’est de ça qu’il est question ici.",
    paragraphs: [
      "Ici, c’est pour celles et ceux qui fredonnent en voiture et se surprennent à le faire. Pour celles et ceux à qui on a dit un jour, il y a longtemps, qu’ils ne pouvaient pas chanter, et qui l’ont cru. Pour celles et ceux qui n’ont pas grandi avec la musique à la maison, ou ne l’ont jamais apprise à l’école, et qui se sont toujours demandé s’ils avaient manqué leur chance.",
      "Vous ne l’avez pas manquée. La musique n’a jamais été réservée à ceux qui l’ont étudiée. Elle appartient à quiconque veut y prendre part, où que vous soyez, quel que soit votre niveau, à n’importe quelle étape de votre parcours.",
      "Nous chantons ensemble, apprenons ensemble, rions ensemble. C’est ça, cet endroit. Chaque semaine, une petite chose : une chanson, une histoire, un peu de science, quelque chose à essayer.",
      "Si vous aimez la musique, surtout le chant, et que vous voulez partager cela avec d’autres, vous avez votre place ici. Surtout si vous n’avez jamais senti que vous aviez votre place dans le monde de la musique.",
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
