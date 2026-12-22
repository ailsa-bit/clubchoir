import { ArrowLeft, Heart, Music2 } from "lucide-react";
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
    paragraphs: [
      "Tra-la-la is my weekly blog about singing, and everything singing brings with it: community, memory, confidence, and a bit of joy.",
      "I’m Ailsa, I direct Club Choir in Montreal, where there are no auditions and no experience needed, everyone is welcome.",
      "Each week I’ll write about one thing: why songs stay with us for decades, how to find your voice if someone once told you you couldn’t sing, what singing does for kids, for low days, for memory as we get older, and how to work music into an ordinary day.",
      "Light, honest, and always based on real research, never made up.",
      "You don’t need to read music, and you don’t need to be a singer. If you’ve ever hummed along to a song in the car, this is for you.",
    ],
  },
  fr: {
    metaTitle: "Qu’est-ce que Tra-la-la ? | Le blogue d’Ailsa — Club Choir",
    metaDescription: "Découvrez Tra-la-la, le blogue hebdomadaire d’Ailsa sur le chant, la communauté et les bienfaits de la musique, documentés par de vraies recherches.",
    eyebrow: "Un mot d’Ailsa",
    title: "Qu’est-ce que Tra-la-la ?",
    back: "Retour à Tra-la-la",
    paragraphs: [
      "Tra-la-la est mon blogue hebdomadaire sur le chant et tout ce que le chant apporte : la communauté, la mémoire, la confiance et un peu de joie.",
      "Je suis Ailsa, je dirige Club Choir à Montréal, où il n’y a pas d’audition et aucune expérience n’est nécessaire : tout le monde est bienvenu.",
      "Chaque semaine, j’écrirai sur une chose : pourquoi les chansons restent avec nous pendant des décennies, comment trouver sa voix si quelqu’un vous a déjà dit que vous ne saviez pas chanter, ce que le chant apporte aux enfants, aux journées plus difficiles et à la mémoire en vieillissant, et comment intégrer la musique dans une journée ordinaire.",
      "Un blogue léger, honnête et toujours fondé sur de vraies recherches, jamais sur des inventions.",
      "Vous n’avez pas besoin de lire la musique ni d’être chanteur ou chanteuse. Si vous avez déjà fredonné une chanson en voiture, ce blogue est pour vous.",
    ],
  },
};

const BlogAbout = () => {
  const { language } = useLanguage();
  const text = copy[language];

  return (
    <div className="px-4 py-10 md:py-16">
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

        <header className="mb-8 text-center">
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

        <article className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-9 md:p-12">
          <Music2 className="mb-7 h-8 w-8 text-primary" aria-hidden="true" />
          <div className="space-y-6 text-lg leading-relaxed text-foreground/85">
            {text.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <footer className="mt-10 border-t border-border pt-7">
            <p className="font-heading text-2xl font-bold text-primary">Tra-la-la,</p>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground">Ailsa</p>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default BlogAbout;
