import { ArrowLeft, BookOpen, Guitar, Heart, Music2 } from "lucide-react";
import { Link } from "react-router-dom";
import PageMeta from "@/components/PageMeta";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  en: {
    metaTitle: "What is Tra-la-la? | Ailsa's Club Choir blog",
    metaDescription: "Meet Tra-la-la, Ailsa’s weekly blog about singing, community and the research-backed benefits of music—for everyone, even if you only hum in the car.",
    eyebrow: "A note from Ailsa",
    title: "What is Tra-la-la?",
    back: "Back to Tra-la-la",
    aboutHeading: "Singing, and everything it brings",
    opening: "Tra-la-la is my weekly blog about singing, and everything singing brings with it: community, memory, confidence, and a bit of joy.",
    welcome: "I’m Ailsa, I direct Club Choir in Montreal. There are no auditions and no experience needed—everyone is welcome.",
    topicsHeading: "One thing each week",
    topicsIntro: "Each week I’ll write about one thing:",
    topics: [
      "Why songs stay with us for decades.",
      "How to find your voice if someone once told you you couldn’t sing.",
      "What singing does for kids, for low days, and for memory as we get older.",
      "How to work music into an ordinary day.",
    ],
    research: "Light, honest, and always based on real research, never made up.",
    closingHeading: "This is for you",
    closing: "You don’t need to read music, and you don’t need to be a singer. If you’ve ever hummed along to a song in the car, this is for you.",
  },
  fr: {
    metaTitle: "Qu’est-ce que Tra-la-la ? | Le blogue d’Ailsa — Club Choir",
    metaDescription: "Découvrez Tra-la-la, le blogue hebdomadaire d’Ailsa sur le chant, la communauté et les bienfaits de la musique, documentés par de vraies recherches.",
    eyebrow: "Un mot d’Ailsa",
    title: "Qu’est-ce que Tra-la-la ?",
    back: "Retour à Tra-la-la",
    aboutHeading: "Le chant et tout ce qu’il apporte",
    opening: "Tra-la-la est mon blogue hebdomadaire sur le chant et tout ce que le chant apporte : la communauté, la mémoire, la confiance et un peu de joie.",
    welcome: "Je suis Ailsa, je dirige Club Choir à Montréal. Il n’y a pas d’audition et aucune expérience n’est nécessaire : tout le monde est bienvenu.",
    topicsHeading: "Un sujet chaque semaine",
    topicsIntro: "Chaque semaine, j’écrirai sur une chose :",
    topics: [
      "Pourquoi les chansons restent avec nous pendant des décennies.",
      "Comment trouver sa voix si quelqu’un vous a déjà dit que vous ne saviez pas chanter.",
      "Ce que le chant apporte aux enfants, aux journées plus difficiles et à la mémoire en vieillissant.",
      "Comment intégrer la musique dans une journée ordinaire.",
    ],
    research: "Un blogue léger, honnête et toujours fondé sur de vraies recherches, jamais sur des inventions.",
    closingHeading: "Ce blogue est pour vous",
    closing: "Vous n’avez pas besoin de lire la musique ni d’être chanteur ou chanteuse. Si vous avez déjà fredonné une chanson en voiture, ce blogue est pour vous.",
  },
};

const BlogAbout = () => {
  const { language } = useLanguage();
  const text = copy[language];

  return (
    <div className="px-4 py-8 sm:py-12 md:py-16">
      <PageMeta
        title={text.metaTitle}
        description={text.metaDescription}
        path="/tra-la-la/about"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: text.title,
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

      <div className="container mx-auto max-w-3xl">
        <Link to="/tra-la-la" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {text.back}
        </Link>

        <header className="mb-8 text-center sm:mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-aqua-light px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-foreground">
            <Heart className="h-4 w-4 text-secondary" aria-hidden="true" />
            {text.eyebrow}
          </div>
          <h1 className="font-heading text-3xl font-bold leading-tight text-foreground sm:text-4xl md:text-5xl">
            {text.title}
          </h1>
          <div className="mx-auto mt-6 flex w-32 gap-2" aria-hidden="true">
            <span className="h-1.5 flex-1 rounded-full bg-pink" />
            <span className="h-1.5 flex-1 rounded-full bg-aqua" />
            <span className="h-1.5 flex-1 rounded-full bg-lime" />
          </div>
        </header>

        <article className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-9 md:p-12">
          <section aria-labelledby="about-singing">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pink-light" aria-hidden="true">
                <Music2 className="h-5 w-5 text-primary" />
              </span>
              <h2 id="about-singing" className="font-heading text-xl font-bold leading-snug text-foreground sm:text-2xl">
                {text.aboutHeading}
              </h2>
            </div>
            <div className="max-w-prose space-y-5 text-base leading-8 text-foreground/90 sm:text-lg sm:leading-8">
              <p>{text.opening}</p>
              <p>{text.welcome}</p>
            </div>
          </section>

          <section className="mt-10 border-t border-border pt-9" aria-labelledby="weekly-topics">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-aqua-light" aria-hidden="true">
                <BookOpen className="h-5 w-5 text-secondary" />
              </span>
              <h2 id="weekly-topics" className="font-heading text-xl font-bold leading-snug text-foreground sm:text-2xl">
                {text.topicsHeading}
              </h2>
            </div>
            <p className="max-w-prose text-base leading-8 text-foreground/90 sm:text-lg sm:leading-8">{text.topicsIntro}</p>
            <ul className="mt-5 space-y-4">
              {text.topics.map((topic) => (
                <li key={topic} className="flex items-start gap-3 text-base leading-8 text-foreground/90 sm:text-lg sm:leading-8">
                  <Music2 className="mt-2 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex items-start gap-3 rounded-2xl bg-aqua-light/60 p-5">
              <BookOpen className="mt-1 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
              <p className="text-base font-semibold leading-7 text-foreground">{text.research}</p>
            </div>
          </section>

          <section className="mt-10 border-t border-border pt-9" aria-labelledby="blog-for-you">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime-light" aria-hidden="true">
                <Heart className="h-5 w-5 text-foreground" />
              </span>
              <h2 id="blog-for-you" className="font-heading text-xl font-bold leading-snug text-foreground sm:text-2xl">
                {text.closingHeading}
              </h2>
            </div>
            <p className="max-w-prose text-base leading-8 text-foreground/90 sm:text-lg sm:leading-8">{text.closing}</p>
          </section>

          <footer className="mt-10 border-t border-border pt-8 text-center">
            <Guitar className="mx-auto mb-4 h-7 w-7 text-primary" aria-hidden="true" />
            <p className="font-heading text-2xl font-bold text-primary">Tra-la-la,</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">Ailsa</p>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default BlogAbout;
