import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BlogPostTemplate from "@/components/BlogPostTemplate";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { blogPosts, getBlogPostsNewestFirst, type BlogPost } from "@/data/blog";

const { pageMetaMock } = vi.hoisted(() => ({ pageMetaMock: vi.fn() }));

vi.mock("@/components/PageMeta", () => ({
  default: (props: Record<string, unknown>) => {
    pageMetaMock(props);
    return null;
  },
}));

const renderTemplate = (post: BlogPost) => render(
  <LanguageProvider>
    <MemoryRouter>
      <BlogPostTemplate post={post} />
    </MemoryRouter>
  </LanguageProvider>,
);

const fixture: BlogPost = {
  slug: "why-songs-stay",
  publishedAt: "2027-01-08",
  theme: { en: "Memory", fr: "Mémoire" },
  question: { en: "Why do songs stay with us?", fr: "Pourquoi les chansons nous accompagnent-elles ?" },
  summary: { en: "A short summary.", fr: "Un court résumé." },
  metaDescription: { en: "An English description.", fr: "Une description française." },
  inShort: { en: "A brief answer.", fr: "Une brève réponse." },
  sections: [
    {
      heading: { en: "What research tells us", fr: "Ce que révèle la recherche" },
      paragraphs: [{ en: "A research paragraph.", fr: "Un paragraphe de recherche." }],
    },
  ],
  tryThis: { en: "Hum a familiar song.", fr: "Fredonnez une chanson familière." },
  sources: [{ title: { en: "Research study", fr: "Étude de recherche" }, url: "https://example.com/study" }],
};

describe("Tra-la-la blog", () => {
  beforeEach(() => {
    pageMetaMock.mockClear();
    localStorage.removeItem("clubchoir-lang");
  });

  it("loads no posts before the reviewed drafts are approved", () => {
    expect(blogPosts).toHaveLength(0);
  });

  it("sorts post listings newest first without changing the source collection", () => {
    const older = { ...fixture, slug: "older", publishedAt: "2027-01-01" };
    const newer = { ...fixture, slug: "newer", publishedAt: "2027-01-15" };
    const posts = [older, newer];

    expect(getBlogPostsNewestFirst(posts).map((post) => post.slug)).toEqual(["newer", "older"]);
    expect(posts.map((post) => post.slug)).toEqual(["older", "newer"]);
  });

  it("renders the question-led article structure with a practical activity and linked sources", () => {
    renderTemplate(fixture);

    expect(screen.getByRole("heading", { level: 1, name: "Why do songs stay with us?" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "In short" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "What research tells us" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Try this" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sources" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Research study" })).toHaveAttribute("href", "https://example.com/study");
    expect(document.querySelector("article footer")?.textContent?.trim()).toBe("Tra-la-la");
    expect(screen.queryByText(/Keep singing|Continuez de chanter/)).not.toBeInTheDocument();
  });

  it("uses the exact same Tra-la-la closing line in French", () => {
    localStorage.setItem("clubchoir-lang", "fr");
    renderTemplate(fixture);

    expect(screen.getByRole("heading", { name: "En bref" })).toBeInTheDocument();
    expect(document.querySelector("article footer")?.textContent?.trim()).toBe("Tra-la-la");
  });

  it("gives each article its own search description and public address", () => {
    renderTemplate(fixture);

    const metadata = pageMetaMock.mock.calls[0][0] as { description: string; path: string };
    expect(metadata.description).toBe("An English description.");
    expect(metadata.path).toBe("/tra-la-la/why-songs-stay");
  });
});
