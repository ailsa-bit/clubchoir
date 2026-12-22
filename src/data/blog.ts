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
  {
    slug: "the-songs-that-remember-for-us",
    publishedAt: "2026-12-22",
    theme: { en: "Culture", fr: "Culture" },
    question: original("The songs that remember for us"),
    summary: original("A song is a way of remembering, and remembering together is what makes a choir a community."),
    metaDescription: original("A song is a way of remembering, and remembering together is what makes a choir a community."),
    openingParagraphs: [
      original("Every choir I have ever stood in front of has taught me the same thing: a song is never just a song. It is a memory with a tune attached. The moment we sing something together, it stops belonging to the page and starts belonging to us."),
      original("I am Māori, and in my culture, that idea is very old. Long before anything was written down, our history travelled in song. The songs carried the names, the places, the love stories and the losses. If you wanted to know where you came from, you listened, and then you sang it back."),
    ],
    sections: [
      {
        heading: original("A song is a library"),
        paragraphs: [
          original("In te reo Māori, a song is a waiata. And waiata have always done far more than entertain. Te Ara, the Encyclopedia of New Zealand, puts it plainly: waiata have always played a vital part in Māori life, recording the deeds of ancestors, lamenting losses, calling to a lover, or marking the birth of an important child."),
          original("A waiata could mark a birth or a death, support a formal speech, urge people to take up a cause, or mourn a loss. Waiata recorded a tribe’s past by naming ancestors, events and places, and they were even used to settle historical debates. If two people disagreed about what happened, the song was the record."),
          original("That is a different way of thinking about a song. Not something you perform and put away, but something you keep, the way you would keep a family photo album or a box of letters."),
        ],
      },
      {
        heading: original("Whakapapa, sung"),
        paragraphs: [
          original("At the heart of all of this is whakapapa, genealogy, the lines of descent that link people to their ancestors, to each other, and to the land. Whakapapa is how you know who you are and where you stand. And for a long time, the way children learned it was through song."),
          original("There is a kind of waiata called oriori, lullabies composed for children, which were used as part of their early education. Imagine that: your family tree, sung to you before you could read, so that by the time you were old enough to join in, the names were already in your mouth."),
          original("People trained to hold this knowledge could carry an astonishing amount of it. Te Ara tells of one person who dictated 341 waiata and prayers from memory, and of Tamarau Waiari, who recited 1,400 names in a dense genealogy before a Native Land Court hearing in the 1890s. No notebooks. Just memory, and a song to hold it in."),
        ],
      },
      {
        heading: original("Still being sung"),
        paragraphs: [
          original("These are not museum pieces. Traditional waiata are still sung on marae and at gatherings today, and new waiata are still being written about the concerns of today."),
          original("In the early twentieth century, Sir Āpirana Ngata spent forty years collecting and recording hundreds of songs and chants from iwi across Aotearoa. They became Ngā Mōteatea, four volumes that Auckland University Press calls the largest and most comprehensive collection of Māori waiata. A national treasure, and a rescue: many of those songs would have been lost with the elders who carried them."),
          original("And at Te Papa, the Taikura Kapa Haka festival gathers hundreds of kaumātua, elders, to sing waiata, some of them more than 120 years old, passed from voice to voice. As the kaumātua there remind us, culture is not inherited; it is practised, lived, and shared."),
        ],
      },
      {
        heading: original("What that means in our choir room"),
        paragraphs: [
          original("I think about that every week when I stand in front of our choir. We are not trying to be perfect. We are doing what people have always done with songs: learning them together, getting them a little wrong, then a little righter, until one evening they belong to all of us."),
          original("Every song we learn becomes a small piece of our shared history. Weeks from now, somebody will hum it in the car and be straight back in that room. That is the whole point. A song is a way of remembering, and remembering together is what makes a choir a community."),
        ],
      },
      {
        heading: original("Try this at home"),
        paragraphs: [
          original("Think of a song somebody sang to you when you were small. Sing one line of it out loud, even if it is wobbly. Then, if you can, ask someone older in your family for a song from their childhood. Write down one line of it, just the way they sang it. That is how a song survives: one person remembering, and one person listening."),
          original("We do not sing to be impressive. We sing so that the good things, and the people we love, stay with us a little longer. The songs remember, and when we sing them, so do we."),
        ],
      },
    ],
    sources: [
      {
        title: original("Rawinia Higgins and Arini Loader, “Traditional Māori songs – waiata tawhito,” Te Ara – the Encyclopedia of New Zealand, published 8 June 2017."),
        url: "https://teara.govt.nz/en/traditional-maori-songs-waiata-tawhito",
      },
      {
        title: original("“Whakapapa – genealogy,” Te Ara – the Encyclopedia of New Zealand."),
        url: "https://teara.govt.nz/en/whakapapa-genealogy/print",
      },
      {
        title: original("“Māori Oral Tradition,” introduction, Auckland University Press."),
        url: "https://aucklanduniversitypress.co.nz/content/9781869408619.pdf",
      },
      {
        title: original("“Ngā Mōteatea: The Songs – Complete Set,” Auckland University Press."),
        url: "https://aucklanduniversitypress.co.nz/nga-moteatea-the-songs-complete-set/",
      },
      {
        title: original("“Te Papa celebrates Matariki and 20 years of Taikura Kapa Haka,” Museum of New Zealand Te Papa Tongarewa."),
        url: "https://www.tepapa.govt.nz/about/press-and-media/press-releases/2026-media-releases/te-papa-celebrates-matariki-and-20-years-of-taikura-kapa-haka",
      },
    ],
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
