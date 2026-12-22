import { ArrowRight, CalendarDays, Guitar, Mic2, Music2, NotebookPen } from "lucide-react";
import { Link } from "react-router-dom";
import PageMeta from "@/components/PageMeta";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatBlogDate, getBlogPostsNewestFirst } from "@/data/blog";
import voiceLessonPhoto from "@/assets/tra-la-la-voice-lesson.webp.asset.json";
import communitySingalongPhoto from "@/assets/tra-la-la-community-singalong.webp.asset.json";

const copy = {
  en: {
    metaTitle: "Tra-la-la | Ailsa's weekly singing blog — Club Choir",
    metaDescription: "Tra-la-la is Ailsa’s weekly Club Choir blog about singing, community, confidence, memory and the joy music brings. No singing experience needed.",
    eyebrow: "A weekly blog by Ailsa",
    subtitle: "Singing, community, and everything singing brings with it.",
    introductionLabel: "A note from Ailsa",
    opening: "You know the song you haven’t heard in forty years, and you still know every word? That’s what this place is about.",
    paragraphs: [
      "This is for the people who hum in the car and catch themselves. For the ones who were told once, a long time ago, that they couldn’t sing, and believed it. For the ones who didn’t grow up with music in the house, or never learned it at school, and always wondered if they’d missed their chance.",
      "You haven’t. Music was never only for the people who studied it. It belongs to anyone who wants a part of it, wherever you are, whatever your level, however far along you are.",
      "We sing together, learn together, laugh together. That’s what this place is. Each week, one small thing: a song, a story, a bit of science, something to try.",
      "If you love music, especially singing, and you want to share that with other people, you have a place here. Especially if you never felt like you belonged anywhere musical before.",
    ],
    latest: "Latest posts",
    newest: "Newest first",
    emptyTitle: "The first post is coming soon.",
    emptyBody: "Ailsa’s first weekly note will appear here soon.",
    readPost: "Read post",
    photoEssay: "Singing, together",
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
    introductionLabel: "Un mot d’Ailsa",
    opening: "Vous connaissez cette chanson que vous n’avez pas entendue depuis quarante ans, mais dont vous savez encore toutes les paroles ? C’est de ça qu’il est question ici.",
    paragraphs: [
      "Ici, c’est pour celles et ceux qui fredonnent en voiture et se surprennent à le faire. Pour celles et ceux à qui on a dit un jour, il y a longtemps, qu’ils ne pouvaient pas chanter, et qui l’ont cru. Pour celles et ceux qui n’ont pas grandi avec la musique à la maison, ou ne l’ont jamais apprise à l’école, et qui se sont toujours demandé s’ils avaient manqué leur chance.",
      "Vous ne l’avez pas manquée. La musique n’a jamais été réservée à ceux qui l’ont étudiée. Elle appartient à quiconque veut y prendre part, où que vous soyez, quel que soit votre niveau, à n’importe quelle étape de votre parcours.",
      "Nous chantons ensemble, apprenons ensemble, rions ensemble. C’est ça, cet endroit. Chaque semaine, une petite chose : une chanson, une histoire, un peu de science, quelque chose à essayer.",
      "Si vous aimez la musique, surtout le chant, et que vous voulez partager cela avec d’autres, vous avez votre place ici. Surtout si vous n’avez jamais senti que vous aviez votre place dans le monde de la musique.",
    ],
    latest: "Derniers articles",
    newest: "Du plus récent au plus ancien",
    emptyTitle: "Le premier article sera bientôt publié.",
    emptyBody: "Le premier mot hebdomadaire d’Ailsa paraîtra ici bientôt.",
    readPost: "Lire l’article",
    photoEssay: "Chanter ensemble",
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
        <header className="border-b border-border pb-10 md:pb-14">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            {text.eyebrow}
          </p>
          <h1 className="mt-5 whitespace-nowrap hyphens-none font-heading text-[clamp(2.25rem,11vw,6rem)] font-bold leading-none tracking-tight text-foreground">
            Tra-la-la
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-8 text-foreground md:text-2xl md:leading-9">
            {text.subtitle}
          </p>
          <div className="mt-8 flex items-center gap-4 text-muted-foreground" aria-hidden="true">
            <Music2 className="h-6 w-6" strokeWidth={1.25} />
            <span className="h-px w-16 bg-border" />
            <Mic2 className="h-6 w-6" strokeWidth={1.25} />
          </div>
        </header>

        <article className="max-w-3xl border-b border-border py-10 sm:py-12 md:py-16" aria-label={text.introductionLabel}>
          <p className="font-heading text-2xl font-medium leading-relaxed text-foreground sm:text-3xl sm:leading-relaxed">
            {text.opening}
          </p>
          <div className="mt-8 space-y-6 text-lg leading-8 text-foreground sm:mt-10 sm:text-xl sm:leading-9">
            {text.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <footer className="mt-10 flex items-center justify-between gap-6 sm:mt-12">
            <div>
              <p className="font-heading text-2xl font-semibold text-foreground">Tra-la-la,</p>
              <p className="mt-1 text-lg text-foreground">Ailsa</p>
            </div>
            <Guitar className="h-14 w-14 shrink-0 text-muted-foreground sm:h-16 sm:w-16" strokeWidth={1} aria-hidden="true" />
          </footer>
        </article>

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
