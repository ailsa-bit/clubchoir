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
  /** The visible article title, in Ailsa's original wording. */
  question: LocalizedBlogText;
  /** A summary for the blog home, drawn from the approved text. */
  summary: LocalizedBlogText;
  /** Unique search description for this article. */
  metaDescription: LocalizedBlogText;
  inShort?: LocalizedBlogText;
  /** Unheaded opening paragraphs before the first section, when supplied. */
  openingParagraphs?: LocalizedBlogText[];
  sections: BlogPostSection[];
  tryThis?: LocalizedBlogText;
  sources: BlogSource[];
}

// Ailsa's posts remain in their original language; only the surrounding interface is translated.
const original = (text: string): LocalizedBlogText => ({ en: text, fr: text });

const rememberingLyricsInShort = "because a song gives your brain a tune, a rhythm, a rhyme and a feeling to hang the words on, and you sang it a hundred times. Your keys got none of that. It isn’t a faulty memory. It’s a memory doing exactly what it was built to do.";

export const blogPosts: BlogPost[] = [
  {
    slug: "why-do-i-remember-lyrics-but-not-my-keys",
    publishedAt: "2026-12-22",
    theme: { en: "Memory", fr: "Mémoire" },
    question: original("Why do I remember lyrics from songs I learned 40 years ago but not where I put my keys?"),
    summary: original(rememberingLyricsInShort),
    metaDescription: original(rememberingLyricsInShort),
    inShort: original(rememberingLyricsInShort),
    openingParagraphs: [
      original("It happens to me all the time. I can be driving along and a song from forty years ago comes on the radio, and every word is just there, waiting. Verse, chorus, the little bridge in the middle. And then I walk into the kitchen and stand there wondering what I came in for. If that sounds familiar, you are in very good company. There is a reason for it, and the reason is rather lovely."),
    ],
    sections: [
      {
        heading: original("The tune does half the remembering"),
        paragraphs: [
          original("A song is not just words. It is words with a scaffolding built around them."),
          original("Music researchers describe melody as a kind of frame that the words hang on. The rhythm tells your brain how long the next word should be. The melody chops a long stretch of words into small, manageable chunks. And the rhyme narrows down what the next word can possibly be, so the right one pops up almost by itself. Once a melody is familiar, the words that go with it are genuinely easier to remember than the same words on their own. The song is doing a lot of the work for you."),
        ],
      },
      {
        heading: original("You sang it a hundred times"),
        paragraphs: [
          original("Here is the other half of it: repetition. We hear the songs we love over and over, across a whole lifetime. Far more often than we read a favourite book or watch a favourite film. Every hearing, every singalong, lays the memory down a little deeper."),
          original("And after enough times, singing a well-known song stops being something you have to think about at all. Researchers compare it to riding a bike. It becomes a kind of body memory. Your mouth knows where the next line goes before your brain has to fetch it. That is why the words can come back even when you are sure you have forgotten them. You haven’t forgotten. Your body remembers."),
        ],
      },
      {
        heading: original("Songs come with feelings attached"),
        paragraphs: [
          original("There is one more ingredient, and it might be the strongest of all: feeling."),
          original("We remember emotional things better than flat, everyday things. That is just how memory works. And songs are soaked in feeling. A song can carry the summer you first heard it, a road trip, a first dance, a kitchen full of people singing after dinner. When a song is tied to a moment like that, your brain marks it as important and holds on tight."),
          original("Researchers have tested this. In one recent study, people were given either a popular song or the same words simply spoken aloud, and asked what memories came back. The songs brought memories to mind far more often than the spoken words, and the memories felt more vivid, like reliving the moment rather than just remembering it."),
        ],
      },
      {
        heading: original("And the music outlasts other memories"),
        paragraphs: [
          original("This is the part that moves me most. Scientists have found that long-term musical memory can stay strong even when other kinds of memory are fading."),
          original("In a study from the Max Planck Institute, researchers located the part of the brain that holds long-term musical memory, and found that it loses fewer brain cells than the surrounding areas in people with Alzheimer’s disease. Another study found that people with Alzheimer’s could still recognise familiar melodies, and some could still sing a melody when given its lyrics, even at later stages of the illness."),
          original("I am not a doctor, and this is not medical advice. But I find it deeply hopeful: the songs we carry seem to live in one of the safest rooms in the house."),
        ],
      },
      {
        heading: original("So what about the keys?"),
        paragraphs: [
          original("Your keys never stood a chance. You put them down once, without a tune, without a rhyme, without a feeling, and without ever doing it a hundred times before. There was nothing for your memory to hold onto. That is not your memory failing. That is your memory working exactly as designed, keeping what mattered and letting the rest go."),
          original("If you are ever genuinely worried about your memory, do talk to your doctor. But if it is just the keys, and the lyrics are still all there, I would say your memory is doing beautifully."),
        ],
      },
    ],
    tryThis: original("Pick a song from your teens, one you haven’t heard in years. Sing the first line out loud, just to yourself. Don’t try to remember the rest. Just start, and see how the next line arrives on its own. That is your memory, and your voice, doing what they have always done."),
    sources: [
      {
        title: original("Kelly Jakubowski, Durham University, “The science of why you can remember song lyrics from years ago” — melody as a scaffold for lyrics, chunking, rhyme, repetition, procedural memory, and emotion."),
        url: "https://www.durham.ac.uk/departments/academic/music/about-us/news/the-science-of-why-you-can-remember-song-lyrics-from-years-ago",
      },
      {
        title: original("Glen Finney, MD, Geisinger, “Why Do We Remember Song Lyrics So Well?” — rhyme and rhythm as mental shortcuts, repetition across lyrics, tune and rhythm, emotion, and motor memory."),
        url: "https://www.geisinger.org/health-and-wellness/wellness-articles/2026/06/19/18/18/why-do-we-remember-song-lyrics-so-well",
      },
      {
        title: original("Tanberg, Yeung & Fernandes, “Evidence of temporal and emotional alignment between song cues and their evoked autobiographical memories,” Memory & Cognition (2025) — song cues evoked autobiographical memories more often than spoken lyrics (49% vs 33%) and with a stronger feeling of reliving."),
        url: "https://link.springer.com/content/pdf/10.3758/s13421-025-01717-w.pdf",
      },
      {
        title: original("Jörn-Henrik Jacobsen and colleagues, Max Planck Institute for Human Cognitive and Brain Sciences, “Alzheimer’s spares long-term musical memory” — the brain area for long-term musical memory loses fewer neurons in Alzheimer’s disease."),
        url: "https://www.mpg.de/9281090/alzheimers-long-term-musical-memory",
      },
      {
        title: original("Cuddy, Duffin, Gill, Brown, Sikka & Vanstone, “Memory for melodies and lyrics in Alzheimer’s disease,” Music Perception (2012) — long-term familiarity for melody and lyrics preserved across stages of Alzheimer’s disease."),
        url: "https://psycnet.apa.org/record/2012-15378-003",
      },
    ],
  },
  {
    slug: "guitar-after-dinner",
    publishedAt: "2026-12-22",
    theme: { en: "Family", fr: "Famille" },
    question: original("Guitar After Dinner"),
    summary: original("Music was ordinary. And because it was ordinary, it never scared me."),
    metaDescription: original("Music was ordinary. And because it was ordinary, it never scared me."),
    openingParagraphs: [
      original("I don’t remember a time when music wasn’t there. It wasn’t something we went out to find, and it wasn’t something we dressed up for. It was just in the house, the way the kettle was in the house, the way the light came through the windows in the late afternoon. Somebody was always humming, or singing along to something, or picking up a guitar. Nobody announced it. Nobody made a fuss. It just happened, the way dinner happened."),
      original("That is the whole of it, really. Music was ordinary. And because it was ordinary, it never scared me."),
    ],
    sections: [
      {
        heading: original("It wasn’t a lesson"),
        paragraphs: [
          original("Nobody sat me down and said, now we are going to learn music. There were no rules about it, no right way to sit, no voice that said you are doing it wrong. You sang if you felt like singing. You joined in if you knew the words, and you hummed along if you didn’t. My mother and my aunties would sing while they worked, harmonizing without even thinking about it, while the men carried the melody. That was just the sound of the house."),
          original("I think that is why I never learned to be afraid of singing. Fear needs a moment to take hold, a moment when someone tells you that you are not good enough, or that you should leave it to the people who can really do it. In my house that moment never came. Singing was not a talent you either had or you didn’t. It was a thing people did, like talking, like laughing. Some people did it more, some less, and nobody kept score."),
        ],
      },
      {
        heading: original("After dinner"),
        paragraphs: [
          original("The part I remember best is after dinner. The plates were cleared, and out came the guitar. Mostly it was my father playing. Sometimes it was my uncle, it depended on whose house we were having dinner at."),
          original("That is the sound I carry with me still: a guitar in a room full of people who are not in a hurry, and voices joining in because that is what you do. Nobody was performing. There was no audience, because everybody was in it. You sang the chorus if you knew it. You made up a harmony if you felt brave. You laughed when it went wrong, and then you sang it again."),
          original("I didn’t know then that this was teaching me something. I know now. It taught me that music belongs to everybody in the room, not just to the best voice in it. It taught me that the best part of a song is not how it sounds, it is how it feels to sing it together."),
        ],
      },
      {
        heading: original("What it gave me"),
        paragraphs: [
          original("Years later, when I started a choir, I didn’t set out to build anything grand. I just wanted a room that felt like that room after dinner. A place where you could walk in, sit down, and sing, without anyone asking what you could do first. No auditions. No experience needed. Everyone welcome. That is not a policy I wrote down one day. It is just how I grew up thinking music worked."),
          original("My mother used to make up lyrics when she didn’t know the words, and I never knew. I sang her version for years, quite sure of myself, until I learned the song for myself later and realised the words had been hers all along. Nobody ever corrected me. That tells you everything about that house."),
          original("People sometimes tell me they would love to sing but they are not singers. I always think of that guitar after dinner. Nobody in that room would have called themselves a singer either. They were just people, singing. That is all a singer is."),
        ],
      },
      {
        heading: original("Try this at home"),
        paragraphs: [
          original("You don’t need a guitar, and you don’t need a good voice. After dinner this week, put on one song you love, and sing along to it. Just the chorus, if you like. Nobody is listening, and nobody is judging, and if the words go wrong, that is fine too. Do it once, and then do it again tomorrow. That is how a house gets music in it. That is how it started in mine."),
        ],
      },
    ],
    sources: [],
  },
];

export function getBlogPostsNewestFirst(posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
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
