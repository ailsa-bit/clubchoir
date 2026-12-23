import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BlogPostTemplate from "@/components/BlogPostTemplate";
import BlogHome from "@/pages/BlogHome";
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

const renderHome = () => render(
  <LanguageProvider>
    <MemoryRouter>
      <BlogHome />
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

  it("loads Ailsa's approved posts exactly in their original language", () => {
    expect(blogPosts).toHaveLength(3);
    expect(blogPosts[0].question.en).toBe("Why do I remember lyrics from songs I learned 40 years ago but not where I put my keys?");
    expect(blogPosts[0].question.fr).toBe(blogPosts[0].question.en);
    expect(blogPosts[0].inShort?.en).toBe("because a song gives your brain a tune, a rhythm, a rhyme and a feeling to hang the words on, and you sang it a hundred times. Your keys got none of that. It isn’t a faulty memory. It’s a memory doing exactly what it was built to do.");
    expect(blogPosts[0].openingParagraphs?.[0].en).toBe("It happens to me all the time. I can be driving along and a song from forty years ago comes on the radio, and every word is just there, waiting. Verse, chorus, the little bridge in the middle. And then I walk into the kitchen and stand there wondering what I came in for. If that sounds familiar, you are in very good company. There is a reason for it, and the reason is rather lovely.");
    expect(blogPosts[0].sources).toHaveLength(5);
    expect(blogPosts[1].question.en).toBe("Guitar After Dinner");
    expect(blogPosts[1].question.fr).toBe("Guitar After Dinner");
    expect(blogPosts[1].inShort).toBeUndefined();
    expect(blogPosts[1].tryThis).toBeUndefined();
    expect(blogPosts[1].sources).toHaveLength(0);
    expect(blogPosts[2].question.en).toBe("The songs that remember for us");
    expect(blogPosts[2].question.fr).toBe("The songs that remember for us");
    expect(blogPosts[2].openingParagraphs?.[1].en).toBe("I am Māori, and in my culture, that idea is very old. Long before anything was written down, our history travelled in song. The songs carried the names, the places, the love stories and the losses. If you wanted to know where you came from, you listened, and then you sang it back.");
    expect(blogPosts[2].sections.at(-1)?.paragraphs).toHaveLength(2);
    expect(blogPosts[2].sources).toHaveLength(5);
  });

  it("does not add research sections to a personal essay", () => {
    renderTemplate({ ...fixture, inShort: undefined, tryThis: undefined, sources: [] });

    expect(screen.queryByRole("heading", { name: "In short" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Try this" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Sources" })).not.toBeInTheDocument();
    expect(document.querySelector("article footer")?.textContent?.trim()).toBe("Tra-la-la");
  });

  it("sorts post listings newest first without changing the source collection", () => {
    const older = { ...fixture, slug: "older", publishedAt: "2027-01-01" };
    const newer = { ...fixture, slug: "newer", publishedAt: "2027-01-15" };
    const posts = [older, newer];

    expect(getBlogPostsNewestFirst(posts).map((post) => post.slug)).toEqual(["newer", "older"]);
    expect(posts.map((post) => post.slug)).toEqual(["older", "newer"]);

    const first = { ...fixture, slug: "first", publishedAt: "2027-01-01" };
    const second = { ...fixture, slug: "second", publishedAt: "2027-01-01" };
    expect(getBlogPostsNewestFirst([first, second]).map((post) => post.slug)).toEqual(["first", "second"]);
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

  it("shows the approved tagline and introduction on the front page", () => {
    renderHome();

    expect(screen.getByText("Sing together. Learn together. Laugh together.")).toBeInTheDocument();
    expect(screen.getByText("Somewhere along the way, someone told you you couldn’t sing. This is the place that says otherwise.")).toBeInTheDocument();
    expect(screen.queryByText(/forty years/)).not.toBeInTheDocument();
  });

  it("shows the approved French tagline and introduction on the front page", () => {
    localStorage.setItem("clubchoir-lang", "fr");
    renderHome();

    expect(screen.getByText("Chantons ensemble. Apprenons ensemble. Rions ensemble.")).toBeInTheDocument();
    expect(screen.getByText("Quelque part en chemin, quelqu’un vous a dit que vous ne saviez pas chanter. Voici l’endroit qui dit le contraire.")).toBeInTheDocument();
  });

  it("gives each article its own search description and public address", () => {
    renderTemplate(fixture);

    const metadata = pageMetaMock.mock.calls[0][0] as { description: string; path: string };
    expect(metadata.description).toBe("An English description.");
    expect(metadata.path).toBe("/tra-la-la/why-songs-stay");
  });
});
