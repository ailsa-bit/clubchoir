import { ArrowRight, CalendarDays, Guitar, Mic2, Music2, NotebookPen } from "lucide-react";
import { Link } from "react-router-dom";
import PageMeta from "@/components/PageMeta";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatBlogDate, getBlogPostsNewestFirst } from "@/data/blog";
import rehearsalPhoto from "@/assets/tra-la-la-rehearsal.webp.asset.json";
import voiceLessonPhoto from "@/assets/tra-la-la-voice-lesson.webp.asset.json";
import communitySingalongPhoto from "@/assets/tra-la-la-community-singalong.webp.asset.json";

const copy = {
  en: {
    metaTitle: "Tra-la-la | Ailsa's weekly singing blog — Club Choir",
    metaDescription: "Tra-la-la is Ailsa’s weekly Club Choir blog about singing, community, confidence, memory and the joy music brings. No singing experience needed.",
    eyebrow: "A weekly blog by Ailsa",
    subtitle: "Singing, community, and everything singing brings with it.",
    latest: "Latest posts",
    newest: "Newest first",
    emptyTitle: "The first post is coming soon.",
    emptyBody: "Ailsa’s first weekly note will appear here soon. Until then, read what Tra-la-la is all about.",
    readIntroduction: "Read the introduction",
    readPost: "Read post",
    photoEssay: "Singing, together",
    featureCaption: "A room full of voices, mid-rehearsal.",
    featureAlt: "Choir singers standing together during a rehearsal in a wood-floored studio.",
    lessonCaption: "A voice lesson in Panjim, Goa.",
    lessonAlt: "Two women during a voice lesson, one seated at a keyboard and the other standing nearby.",
    singalongCaption: "A community singalong in Hannover.",
    singalongAlt: "A large group singing together in a church hall.",
    cropped: "Cropped for layout",
  },
  fr: {
    metaTitle: "Tra-la-la | Le blogue hebdomadaire d’Ailsa — Club Choir",
    metaDescription: "Tra-la-la est le blogue hebdomadaire d’Ailsa sur le chant, la communauté, la confiance, la mémoire et la joie que la musique apporte.",
    eyebrow: "Le blogue hebdomadaire d’Ailsa",
    subtitle: "Le chant, la communauté et tout ce que le chant apporte.",
    latest: "Derniers articles",
    newest: "Du plus récent au plus ancien",
    emptyTitle: "Le premier article sera bientôt publié.",
    emptyBody: "Le premier mot hebdomadaire d’Ailsa paraîtra ici bientôt. D’ici là, découvrez l’esprit de Tra-la-la.",
    readIntroduction: "Lire la présentation",
    readPost: "Lire l’article",
    photoEssay: "Chanter ensemble",
    featureCaption: "Une salle pleine de voix, en pleine répétition.",
    featureAlt: "Des choristes répètent ensemble dans un studio au plancher de bois.",
    lessonCaption: "Un cours de chant à Panjim, à Goa.",
    lessonAlt: "Deux femmes pendant un cours de chant, l’une assise au clavier et l’autre debout à proximité.",
    singalongCaption: "Un chant collectif à Hanovre.",
    singalongAlt: "Un grand groupe de personnes chantant ensemble dans une église.",
    cropped: "Recadrage pour la mise en page",
  },
};

type PhotoCreditProps = {
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  language: "en" | "fr";
  cropped: string;
};

const PhotoCredit = ({ author, sourceUrl, license, licenseUrl, language, cropped }: PhotoCreditProps) => (
  <p className="mt-2 text-xs leading-5 text-muted-foreground">
    {language === "fr" ? "Photo : " : "Photo: "}
    <a href={sourceUrl} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground">
      {author} / Wikimedia Commons
    </a>
    {" · "}
    <a href={licenseUrl} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground">
      {license}
    </a>
    {" · "}{cropped}
  </p>
);

const BlogHome = () => {
  const { language } = useLanguage();
  const text = copy[language];
  const posts = getBlogPostsNewestFirst();

  return (
    <div className="px-5 py-10 sm:px-6 md:py-16">
      <PageMeta
        title={text.metaTitle}
        description={text.metaDescription}
        path="/tra-la-la"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Tra-la-la",
          description: text.metaDescription,
          url: "https://clubchoir.ca/tra-la-la",
          inLanguage: ["en-CA", "fr-CA"],
          isAccessibleForFree: true,
          author: { "@type": "Person", name: "Ailsa Pehi" },
          publisher: { "@type": "Organization", name: "Club Choir", url: "https://clubchoir.ca" },
          blogPost: posts.map((post) => ({
            "@type": "BlogPosting",
            headline: post.question[language],
            description: post.metaDescription[language],
            datePublished: post.publishedAt,
            url: `https://clubchoir.ca/tra-la-la/${post.slug}`,
          })),
        }}
      />

      <div className="container mx-auto max-w-6xl">
        <header className="grid items-center gap-10 border-b border-border pb-10 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-14 md:pb-14">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <span className="h-px w-10 bg-primary" aria-hidden="true" />
              {text.eyebrow}
            </p>
            <h1 className="mt-5 font-heading text-6xl font-bold leading-none tracking-tight text-foreground sm:text-7xl md:text-8xl">
              Tra-la-la
            </h1>
            <p className="mt-6 max-w-md text-xl leading-8 text-foreground md:text-2xl md:leading-9">
              {text.subtitle}
            </p>
            <Link
              to="/tra-la-la/about"
              className="mt-7 inline-flex min-h-11 items-center gap-3 border-b border-primary pb-1 font-semibold text-primary transition-colors hover:text-foreground"
            >
              {text.readIntroduction}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="mt-9 flex items-center gap-4 text-muted-foreground" aria-hidden="true">
              <Music2 className="h-6 w-6" strokeWidth={1.25} />
              <span className="h-px w-16 bg-border" />
              <Mic2 className="h-6 w-6" strokeWidth={1.25} />
            </div>
          </div>

          <figure>
            <div className="aspect-[4/3] overflow-hidden rounded-md bg-muted">
              <img
                src={rehearsalPhoto.url}
                alt={text.featureAlt}
                width={1200}
                height={803}
                loading="eager"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-3">
              <p className="text-sm font-medium text-foreground">{text.featureCaption}</p>
              <PhotoCredit
                author="VocalEssence Ensemble Singers"
                sourceUrl="https://commons.wikimedia.org/wiki/File:BBC_Singers_at_Maida_Vale.jpg"
                license="CC BY-SA 2.0"
                licenseUrl="https://creativecommons.org/licenses/by-sa/2.0"
                language={language}
                cropped={text.cropped}
              />
            </figcaption>
          </figure>
        </header>

        <section className="mt-14 md:mt-20" aria-labelledby="singing-together">
          <div className="mb-6 flex items-center gap-4">
            <Guitar className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.25} aria-hidden="true" />
            <h2 id="singing-together" className="font-heading text-xl font-semibold text-foreground md:text-2xl">{text.photoEssay}</h2>
            <span className="h-px flex-1 bg-border" aria-hidden="true" />
          </div>

          <div className="grid gap-10 md:grid-cols-2 md:gap-8">
            <figure>
              <div className="aspect-[4/3] overflow-hidden rounded-md bg-muted">
                <img
                  src={voiceLessonPhoto.url}
                  alt={text.lessonAlt}
                  width={1200}
                  height={900}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3">
                <p className="text-sm font-medium text-foreground">{text.lessonCaption}</p>
                <PhotoCredit
                  author="Fredericknoronha"
                  sourceUrl="https://commons.wikimedia.org/wiki/File:Voice_training,_at_Panjim,_Goa.jpg"
                  license="CC BY-SA 4.0"
                  licenseUrl="https://creativecommons.org/licenses/by-sa/4.0"
                  language={language}
                  cropped={text.cropped}
                />
              </figcaption>
            </figure>

            <figure>
              <div className="aspect-[4/3] overflow-hidden rounded-md bg-muted">
                <img
                  src={communitySingalongPhoto.url}
                  alt={text.singalongAlt}
                  width={1200}
                  height={900}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3">
                <p className="text-sm font-medium text-foreground">{text.singalongCaption}</p>
                <PhotoCredit
                  author="Buddi1947"
                  sourceUrl="https://commons.wikimedia.org/wiki/File:Singalong_2011_Hannover.jpg"
                  license="CC BY-SA 3.0"
                  licenseUrl="https://creativecommons.org/licenses/by-sa/3.0"
                  language={language}
                  cropped={text.cropped}
                />
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="mt-16 md:mt-24" aria-labelledby="latest-posts">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
            <h2 id="latest-posts" className="font-heading text-3xl font-bold text-foreground md:text-4xl">
              {text.latest}
            </h2>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{text.newest}</span>
          </div>

          {posts.length === 0 ? (
            <div className="border-b border-border py-12 md:py-16">
              <NotebookPen className="h-8 w-8 text-primary" strokeWidth={1.25} aria-hidden="true" />
              <h3 className="mt-5 font-heading text-2xl font-bold text-foreground md:text-3xl">{text.emptyTitle}</h3>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">{text.emptyBody}</p>
              <Link
                to="/tra-la-la/about"
                className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
              >
                {text.readIntroduction}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-x-12 gap-y-12 md:grid-cols-2">
              {posts.map((post) => (
                <article key={post.slug} className="border-t border-border pt-6">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <time dateTime={post.publishedAt} className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                      {formatBlogDate(post.publishedAt, language)}
                    </time>
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-primary">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                      {post.theme[language]}
                    </span>
                  </div>
                  <h3 className="mt-5 font-heading text-2xl font-bold leading-snug text-foreground md:text-3xl">
                    <Link to={`/tra-la-la/${post.slug}`} className="transition-colors hover:text-primary">
                      {post.question[language]}
                    </Link>
                  </h3>
                  <p className="mt-4 text-base leading-8 text-foreground/80 md:text-lg md:leading-8">{post.summary[language]}</p>
                  <Link to={`/tra-la-la/${post.slug}`} className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline">
                    {text.readPost}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default BlogHome;
