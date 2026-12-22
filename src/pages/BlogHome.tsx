import { ArrowRight, BookOpen, CalendarDays, Guitar, Mic2, Music2, NotebookPen } from "lucide-react";
import { Link } from "react-router-dom";
import PageMeta from "@/components/PageMeta";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatBlogDate, getBlogPostsNewestFirst } from "@/data/blog";

const copy = {
  en: {
    metaTitle: "Tra-la-la | Ailsa's weekly singing blog — Club Choir",
    metaDescription: "Tra-la-la is Ailsa’s weekly Club Choir blog about singing, community, confidence, memory and the joy music brings. No singing experience needed.",
    eyebrow: "A weekly blog by Ailsa",
    subtitle: "Singing, community, and everything singing brings with it.",
    introduction: "What is Tra-la-la?",
    latest: "Latest posts",
    newest: "Newest first",
    emptyTitle: "The first post is coming soon.",
    emptyBody: "Ailsa’s first weekly note will appear here soon. Until then, read what Tra-la-la is all about.",
    readIntroduction: "Read the introduction",
    readPost: "Read post",
  },
  fr: {
    metaTitle: "Tra-la-la | Le blogue hebdomadaire d’Ailsa — Club Choir",
    metaDescription: "Tra-la-la est le blogue hebdomadaire d’Ailsa sur le chant, la communauté, la confiance, la mémoire et la joie que la musique apporte.",
    eyebrow: "Le blogue hebdomadaire d’Ailsa",
    subtitle: "Le chant, la communauté et tout ce que le chant apporte.",
    introduction: "Qu’est-ce que Tra-la-la ?",
    latest: "Derniers articles",
    newest: "Du plus récent au plus ancien",
    emptyTitle: "Le premier article sera bientôt publié.",
    emptyBody: "Le premier mot hebdomadaire d’Ailsa paraîtra ici bientôt. D’ici là, découvrez l’esprit de Tra-la-la.",
    readIntroduction: "Lire la présentation",
    readPost: "Lire l’article",
  },
};

const BlogHome = () => {
  const { language } = useLanguage();
  const text = copy[language];
  const posts = getBlogPostsNewestFirst();

  return (
    <div className="px-4 py-10 md:py-16">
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

      <div className="container mx-auto max-w-5xl">
        <section className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm">
          <div className="flex h-2" aria-hidden="true">
            <span className="flex-1 bg-pink" />
            <span className="flex-1 bg-aqua" />
            <span className="flex-1 bg-lime" />
            <span className="flex-1 bg-purple" />
          </div>
          <div className="px-6 py-10 text-center sm:px-10 md:px-16 md:py-16">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-pink-light px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-foreground">
              <Music2 className="h-4 w-4 text-primary" aria-hidden="true" />
              {text.eyebrow}
            </div>
            <h1 className="font-heading text-5xl font-bold tracking-tight text-foreground sm:text-6xl md:text-7xl">
              Tra-la-la
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-muted-foreground md:text-xl md:leading-9">
              {text.subtitle}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3" aria-hidden="true">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aqua-light">
                <Guitar className="h-5 w-5 text-secondary" />
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pink-light">
                <Music2 className="h-5 w-5 text-primary" />
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime-light">
                <Mic2 className="h-5 w-5 text-foreground" />
              </span>
            </div>
            <Link
              to="/tra-la-la/about"
              className="mt-7 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:text-base"
            >
              {text.introduction}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="mt-10 md:mt-14" aria-labelledby="latest-posts">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <h2 id="latest-posts" className="font-heading text-2xl font-bold text-foreground md:text-3xl">
              {text.latest}
            </h2>
            <span className="text-sm font-medium text-muted-foreground">{text.newest}</span>
          </div>

          {posts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-primary/40 bg-pink-light/40 px-6 py-12 text-center md:py-16">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-card shadow-sm">
                <NotebookPen className="h-7 w-7 text-primary" aria-hidden="true" />
              </div>
              <h3 className="font-heading text-2xl font-bold text-foreground">{text.emptyTitle}</h3>
              <p className="mx-auto mt-4 max-w-xl text-base leading-8 text-muted-foreground md:text-lg md:leading-8">{text.emptyBody}</p>
              <Link
                to="/tra-la-la/about"
                className="mt-6 inline-flex items-center gap-2 font-semibold text-primary hover:underline"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                {text.readIntroduction}
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {posts.map((post) => (
                <article key={post.slug} className="rounded-3xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md md:p-8">
                  <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <time dateTime={post.publishedAt} className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                      {formatBlogDate(post.publishedAt, language)}
                    </time>
                    <span className="rounded-full bg-aqua-light px-3 py-1 text-xs font-bold uppercase tracking-wide text-foreground">
                      {post.theme[language]}
                    </span>
                  </div>
                  <h3 className="font-heading text-2xl font-bold leading-snug text-foreground">
                    <Link to={`/tra-la-la/${post.slug}`} className="transition-colors hover:text-primary">
                      {post.question[language]}
                    </Link>
                  </h3>
                  <p className="mt-4 max-w-prose text-base leading-8 text-foreground/80 md:text-lg md:leading-8">{post.summary[language]}</p>
                  <Link to={`/tra-la-la/${post.slug}`} className="mt-5 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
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
