import { ArrowLeft, BookOpen, CalendarDays, ExternalLink, Guitar, Lightbulb, Music2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import PageMeta from "@/components/PageMeta";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatBlogDate, type BlogPost } from "@/data/blog";

const labels = {
  en: {
    back: "Back to Tra-la-la",
    byline: "By Ailsa, Club Choir director",
    inShort: "In short",
    tryThis: "Try this",
    sources: "Sources",
    signOff: "Tra-la-la",
  },
  fr: {
    back: "Retour à Tra-la-la",
    byline: "Par Ailsa, cheffe de chœur de Club Choir",
    inShort: "En bref",
    tryThis: "À essayer",
    sources: "Sources",
    signOff: "Tra-la-la",
  },
};

const BlogPostTemplate = ({ post }: { post: BlogPost }) => {
  const { language } = useLanguage();
  const text = labels[language];
  const path = `/tra-la-la/${post.slug}`;
  const title = post.question[language];
  const description = post.metaDescription[language];

  return (
    <div className="px-4 py-10 md:py-16">
      <PageMeta
        title={`${title} | Tra-la-la — Club Choir`}
        description={description}
        path={path}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: title,
          description,
          datePublished: post.publishedAt,
          inLanguage: language === "fr" ? "fr-CA" : "en-CA",
          mainEntityOfPage: `https://clubchoir.ca${path}`,
          author: { "@type": "Person", name: "Ailsa Pehi" },
          publisher: { "@type": "Organization", name: "Club Choir", url: "https://clubchoir.ca" },
          isPartOf: { "@type": "Blog", name: "Tra-la-la", url: "https://clubchoir.ca/tra-la-la" },
          isAccessibleForFree: true,
          citation: post.sources.map((source) => source.url),
        }}
      />

      <div className="container mx-auto max-w-3xl">
        <Link to="/tra-la-la" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {text.back}
        </Link>

        <article>
          <header className="mb-9">
            <div className="mb-6 flex items-center gap-3" aria-hidden="true">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pink-light">
                <Music2 className="h-5 w-5 text-primary" />
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aqua-light">
                <Guitar className="h-5 w-5 text-secondary" />
              </span>
            </div>
            <div className="mb-5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="rounded-full bg-aqua-light px-3 py-1 text-xs font-bold uppercase tracking-wide text-foreground">
                {post.theme[language]}
              </span>
              <time dateTime={post.publishedAt} className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                {formatBlogDate(post.publishedAt, language)}
              </time>
            </div>
            <h1 className="font-heading text-3xl font-bold leading-tight text-foreground sm:text-4xl md:text-5xl">
              {title}
            </h1>
            <p className="mt-4 font-medium text-muted-foreground">{text.byline}</p>
          </header>

          {post.inShort && (
            <section className="mb-10 rounded-3xl border border-primary/25 bg-pink-light/45 p-6 md:p-8" aria-labelledby="in-short">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 id="in-short" className="font-heading text-xl font-bold text-foreground">{text.inShort}</h2>
              </div>
              <p className="max-w-prose text-base leading-8 text-foreground/90 sm:text-lg sm:leading-8">{post.inShort[language]}</p>
            </section>
          )}

          {post.openingParagraphs && (
            <div className="mb-10 max-w-prose space-y-5 text-base leading-8 text-foreground/90 sm:text-lg sm:leading-8">
              {post.openingParagraphs.map((paragraph) => (
                <p key={paragraph.en}>{paragraph[language]}</p>
              ))}
            </div>
          )}

          <div className="space-y-10">
            {post.sections.map((section, index) => (
              <section key={section.heading.en} aria-labelledby={`post-section-${index}`}>
                <h2 id={`post-section-${index}`} className="mb-4 font-heading text-2xl font-bold leading-snug text-foreground md:text-3xl">
                  {section.heading[language]}
                </h2>
                <div className="max-w-prose space-y-5 text-base leading-8 text-foreground/90 sm:text-lg sm:leading-8">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph.en}>{paragraph[language]}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {post.tryThis && (
            <section className="my-10 rounded-3xl border border-secondary/25 bg-aqua-light/55 p-6 md:p-8" aria-labelledby="try-this">
              <div className="mb-3 flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-secondary" aria-hidden="true" />
                <h2 id="try-this" className="font-heading text-xl font-bold text-foreground">{text.tryThis}</h2>
              </div>
              <p className="max-w-prose text-base leading-8 text-foreground/90 sm:text-lg sm:leading-8">{post.tryThis[language]}</p>
            </section>
          )}

          {post.sources.length > 0 && (
            <section className="border-t border-border pt-8" aria-labelledby="post-sources">
              <div className="mb-4 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 id="post-sources" className="font-heading text-xl font-bold text-foreground">{text.sources}</h2>
              </div>
              <ul className="space-y-5">
                {post.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-start gap-2 font-medium text-primary hover:underline"
                    >
                      <span>{source.title[language]}</span>
                      <ExternalLink className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block break-all text-sm leading-6 text-muted-foreground hover:underline"
                    >
                      {source.url}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <footer className="mt-10 rounded-3xl bg-pink-light/45 px-6 py-8 text-center">
            <Music2 className="mx-auto mb-3 h-6 w-6 text-primary" aria-hidden="true" />
            <p className="font-heading text-2xl font-bold text-foreground">{text.signOff}</p>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default BlogPostTemplate;
