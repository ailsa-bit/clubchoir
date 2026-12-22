export type BlogLanguage = "en" | "fr";

export interface LocalizedBlogText {
  en: string;
  fr: string;
}

export interface BlogPostSection {
  heading: LocalizedBlogText;
  paragraphs: LocalizedBlogText[];
}

export interface BlogSource {
  title: LocalizedBlogText;
  url: string;
}

export interface BlogPost {
  slug: string;
  /** ISO calendar date: YYYY-MM-DD. */
  publishedAt: string;
  theme: LocalizedBlogText;
  /** The visible article title, always written as a question. */
  question: LocalizedBlogText;
  /** One-sentence summary for the blog home. */
  summary: LocalizedBlogText;
  /** Unique search description for this article. */
  metaDescription: LocalizedBlogText;
  inShort: LocalizedBlogText;
  sections: BlogPostSection[];
  tryThis: LocalizedBlogText;
  sources: BlogSource[];
}

// Drafts remain unpublished until Ailsa approves them.
export const blogPosts: BlogPost[] = [];

export function getBlogPostsNewestFirst(posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return [...posts].sort(
    (a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug),
  );
}

export function findBlogPost(slug: string | undefined): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function formatBlogDate(date: string, language: BlogLanguage): string {
  return new Intl.DateTimeFormat(language === "fr" ? "fr-CA" : "en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
