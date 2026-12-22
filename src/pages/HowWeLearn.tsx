import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarDays,
  Clock3,
  FolderOpen,
  Mail,
  Music2,
  Palette,
  Plus,
  RotateCcw,
  Mic2,
  TrendingUp,
  Waves,
} from "lucide-react";
import PageMeta from "@/components/PageMeta";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  en: {
    title: "Club Choir: Your map to 10 songs in 10 weeks, and how we get to the showcase on week 14",
    description: "A members-only guide to weekly rehearsals, choir vocabulary, group colours and practice resources.",
    back: "Back to My Choir",
    jumpLabel: "Jump to a section",
    jumpLinks: [
      { id: "weekly-routine", number: "01", label: "How does each week work?" },
      { id: "session-overview", number: "02", label: "How does a 14-week session work?" },
      { id: "rehearsal-words", number: "03", label: "Words you will hear in rehearsal" },
      { id: "four-colours", number: "04", label: "The Club Choir colours" },
      { id: "binder-marks", number: "05", label: "Binder Marks" },
      { id: "practice-resources", number: "06", label: "Practice, binders and resources" },
    ],
    weeklyTitle: "HOW DOES EACH WEEK WORK?",
    weeklyHours: "We sing from 7:00 to 8:30 PM each week, and unless something unexpected comes up, we start right on time.",
    weekly: [
      "Warm up, 5 minutes",
      "Review the song from the week before, 10 minutes",
      "Start learning the new song, 65 minutes",
      "Record ourselves singing, 10 minutes",
      "If we have extra time, we will review a song from a previous week, a song we might need to work on further.",
      "As the weeks go by we get better at learning our parts.",
    ],
    sessionTitle: "HOW DOES A 14-WEEK SESSION WORK?",
    sessionWeeks: [
      { label: "Weeks 1 to 10", description: "We learn a different song each week." },
      { label: "Week 11 (review week 1)", description: "We review songs 1 to 5." },
      { label: "Week 12 (review week 2)", description: "We review songs 6 to 10." },
      { label: "Week 13 (review week 3)", description: "A full rehearsal of all songs." },
      { label: "Week 14", description: "Dress rehearsal from 5:30 to 6:00 PM, then the Showcase at your location starting at 7pm for about an hour." },
    ],
    wordsTitle: "WORDS YOU WILL HEAR IN REHEARSAL",
    words: [
      { term: "Melody", definition: "the main tune of the song, the part you would hum if someone asked you what the song sounds like. It is the line everyone recognises." },
      { term: "Harmony", definition: "the other notes sung alongside the melody that make it sound fuller and richer. When two groups sing different notes that fit together, that is harmony." },
      { term: "Phrasing", definition: "shaping a line of singing, where you breathe, where you lean on a word, how you connect the notes so it flows like a sentence." },
      { term: "Ear training", definition: "learning to hear the notes and hold your own part against the other group. Singing along with the opposite colour’s part at home helps train your ear." },
      { term: "Rhythmic part", definition: "a repeating pattern that drives the beat, oohs, hums, ahhs, ba-ba-ba, or a few words sung over and over while the other group carries the tune. Think of it as being part of the band for that section. Never clapping, since our hands are busy holding our binders." },
      { term: "Dynamics", definition: "how loudly or softly we sing, and how we change the volume to bring out the feeling of a song." },
      { term: "Unison", definition: "everyone sings the same notes at the same time. We are all singing one musical line together." },
      { term: "Arrangement", definition: "the way a song is put together for our choir, including who sings the melody, harmony or rhythmic parts, and when." },
      { term: "Verse", definition: "a section that usually tells more of the story. The words often change each time the verse returns." },
      { term: "Chorus", definition: "the section that comes back with the same main idea and often the same words. It is usually the part we remember most." },
      { term: "Bridge", definition: "a contrasting section that brings something new before the song returns to a familiar chorus or verse." },
      { term: "Warm-up", definition: "a few gentle voice and body exercises that help us get ready to sing with more ease." },
    ],
    coloursTitle: "THE CLUB CHOIR COLOURS",
    coloursIntro: "During our first 10 weeks, we learn our songs from slides on a screen at the front of the room so we can keep our heads up instead of looking down at our binders — and you’ll still have lyric sheets handy for making notes.",
    groupColours: "Blue and Pink are your group colours. They are not defined by range. You’re not Blue because you sing low or Pink because you sing high. Every arrangement can be sung by every voice, male and female.",
    yellow: "Yellow: everyone sings together in unison, same notes, same words.",
    orange: "Orange: one colour sings the melody, the other side sings the harmony.",
    switchQuestion: "Do I have to stick to the same colour all session?",
    switchAnswer: "No. If a song is coming up and you prefer to sing the melody or harmony on that song, you can switch for the week. When it comes time for the showcase you will need to stand in the middle so you can go between each group without physically moving.",
    partQuestion: "How do I know which part I am singing?",
    partAnswer: "Each week we alternate: one week the Blue group sings the melody while the Pink group sings the harmony or rhythmic parts, and the next week it is reversed, so the Pink group sings the melody while the Blue group sings the harmony or rhythmic parts. We alternate every week, so both groups get their turn at everything. It will also be written on your binder sheet and explained on the day you are learning the song. As the weeks go by you will know the rhythm.",
    binderMarksTitle: "BINDER MARKS",
    binderMarksIntro: "Five quick marks you can draw on your lyric sheet with a pen. No colours needed — Ailsa writes the colours on your binder herself as a reference.",
    binderMarks: [
      { symbol: "↗ ↘", label: "Diagonal arrow at the end of a line", meaning: "the tune goes up or drops down into the next line." },
      { symbol: "+ −", label: "+ and -", meaning: "get or start louder, get or start softer." },
      { symbol: "/", label: "/", meaning: "breathe here." },
      { symbol: "~", label: "~", meaning: "hold that note longer." },
      { symbol: "○", label: "Circle", meaning: "tricky bits to practise at home with the Friday recording." },
    ],
    practiceTitle: "PRACTICE, BINDERS AND RESOURCES",
    practice: [
      {
        question: "Should I warm up before I come to practice?",
        answer: "We do a very light warm-up for our voice and body at rehearsal. If you would like to warm up more, you can use some of the warm-up resources on YouTube that have been provided. If your goal is to strengthen your voice, you should do vocal exercises every day. This is not necessary, but it will help your choir practice every week.",
      },
      {
        question: "Where do I get the lyric sheets for my binder?",
        answer: "Lyric sheets are printed every week for the song we practice, and lyric sheets from prior weeks are available too.",
      },
      {
        question: "Why can’t I have the resources for all of the songs at the same time?",
        answer: "It is important for us to learn the song together so I can give instructions on dynamics and we can work together as a group. Sometimes if you learn on your own we can develop bad habits, and we want to try and avoid that.",
      },
      {
        question: "How should I use the resources?",
        answer: "All resources are provided on the Friday before the week we learn a particular song. Listen to the recordings or watch the videos if you have time (this is not necessary but it will help), consult the binder lyrics and the slides just to get familiar with the material. More importantly, the resources are there so you can practice after you have learned the song, with all of the instructions attached, and you can sing along with me or the opposite colour to start training your ear. Everything is optional, not necessary.",
      },
    ],
    weeklyEmailsTitle: "Each week you will receive 2 emails from Club Choir:",
    weeklyEmails: [
      "Friday by 12pm: in this email you will get an update or reminders for the following week in Ailsa’s weekly message and announcements, a description of the new song, links to the video we recorded together, and a link to the resource page with the new resources, including binder lyrics, slides, audio and video recordings.",
      "On the day of choir, you will receive an email in the morning with general reminders that choir is tonight, and if there are any special messages, you will get them the morning of choir.",
    ],
    resources: "Open Song Resources",
  },
  fr: {
    title: "Club Choir : votre parcours pour apprendre 10 chansons en 10 semaines, et comment nous nous préparons au spectacle de la semaine 14",
    description: "Un guide réservé aux membres sur les répétitions, le vocabulaire de chorale, les couleurs des groupes et les ressources de pratique.",
    back: "Retour à Ma chorale",
    jumpLabel: "Aller à une section",
    jumpLinks: [
      { id: "weekly-routine", number: "01", label: "Comment fonctionne chaque semaine ?" },
      { id: "session-overview", number: "02", label: "Comment fonctionne une session de 14 semaines ?" },
      { id: "rehearsal-words", number: "03", label: "Les mots que vous entendrez aux répétitions" },
      { id: "four-colours", number: "04", label: "Les couleurs de Club Choir" },
      { id: "binder-marks", number: "05", label: "Repères dans le classeur" },
      { id: "practice-resources", number: "06", label: "Pratique, classeurs et ressources" },
    ],
    weeklyTitle: "COMMENT FONCTIONNE CHAQUE SEMAINE ?",
    weeklyHours: "Nous chantons de 19 h à 20 h 30 chaque semaine et, sauf imprévu, nous commençons pile à l’heure.",
    weekly: [
      "Échauffement, 5 minutes",
      "Révision de la chanson de la semaine précédente, 10 minutes",
      "Apprentissage de la nouvelle chanson, 65 minutes",
      "Enregistrement de notre chant, 10 minutes",
      "Si nous avons du temps supplémentaire, nous réviserons une chanson d’une semaine précédente, une chanson que nous devrons peut-être travailler davantage.",
      "Au fil des semaines, nous apprenons de mieux en mieux nos parties.",
    ],
    sessionTitle: "COMMENT FONCTIONNE UNE SESSION DE 14 SEMAINES ?",
    sessionWeeks: [
      { label: "Semaines 1 à 10", description: "Nous apprenons une chanson différente chaque semaine." },
      { label: "Semaine 11 (semaine de révision 1)", description: "Nous révisons les chansons 1 à 5." },
      { label: "Semaine 12 (semaine de révision 2)", description: "Nous révisons les chansons 6 à 10." },
      { label: "Semaine 13 (semaine de révision 3)", description: "Une répétition complète de toutes les chansons." },
      { label: "Semaine 14", description: "Répétition générale de 17 h 30 à 18 h, puis le spectacle à votre lieu de chorale, à partir de 19 h, pendant environ une heure." },
    ],
    wordsTitle: "LES MOTS QUE VOUS ENTENDREZ AUX RÉPÉTITIONS",
    words: [
      { term: "Mélodie", definition: "l’air principal de la chanson, la partie que vous fredonneriez si quelqu’un vous demandait à quoi ressemble la chanson. C’est la ligne que tout le monde reconnaît." },
      { term: "Harmonie", definition: "les autres notes chantées avec la mélodie pour lui donner une sonorité plus pleine et plus riche. Quand deux groupes chantent des notes différentes qui s’accordent, c’est de l’harmonie." },
      { term: "Phrasé", definition: "la façon de modeler une ligne de chant : où respirer, sur quel mot insister et comment lier les notes pour que le tout coule comme une phrase." },
      { term: "Écoute musicale", definition: "apprendre à entendre les notes et à tenir sa propre partie pendant que l’autre groupe chante. Chanter à la maison avec la partie de la couleur opposée aide à développer votre oreille." },
      { term: "Partie rythmique", definition: "un motif répété qui porte le rythme : des « ou », des « hm », des « a », des « ba-ba-ba » ou quelques mots répétés pendant que l’autre groupe porte la mélodie. Imaginez que vous faites partie du groupe musical pour ce passage. Ne tapez jamais des mains, puisqu’elles sont occupées à tenir vos classeurs." },
      { term: "Dynamique", definition: "la force ou la douceur de notre chant, et les changements de volume qui font ressortir l’émotion d’une chanson." },
      { term: "Unisson", definition: "tout le monde chante les mêmes notes en même temps. Nous chantons tous une seule ligne musicale ensemble." },
      { term: "Arrangement", definition: "la façon dont une chanson est organisée pour notre chorale, notamment qui chante la mélodie, l’harmonie ou les parties rythmiques, et à quel moment." },
      { term: "Couplet", definition: "une section qui fait généralement avancer l’histoire. Les paroles changent souvent chaque fois que le couplet revient." },
      { term: "Refrain", definition: "la section qui revient avec la même idée principale et souvent les mêmes paroles. C’est habituellement la partie dont on se souvient le plus." },
      { term: "Pont", definition: "une section contrastante qui apporte quelque chose de nouveau avant le retour d’un refrain ou d’un couplet familier." },
      { term: "Échauffement", definition: "quelques exercices doux pour la voix et le corps qui nous aident à nous préparer à chanter avec plus d’aisance." },
    ],
    coloursTitle: "LES COULEURS DE CLUB CHOIR",
    coloursIntro: "Pendant nos 10 premières semaines, nous apprenons nos chansons à l’aide de diapositives affichées sur un écran à l’avant de la salle afin de garder la tête haute au lieu de regarder nos classeurs — et vous aurez toujours des feuilles de paroles à portée de main pour prendre des notes.",
    groupColours: "Bleu et Rose sont les couleurs de vos groupes. Elles ne sont pas définies par la tessiture. Vous n’êtes pas Bleu parce que vous chantez grave ni Rose parce que vous chantez aigu. Chaque arrangement peut être chanté par toutes les voix, masculines et féminines.",
    yellow: "Jaune : tout le monde chante ensemble à l’unisson, mêmes notes, mêmes paroles.",
    orange: "Orange : une couleur chante la mélodie, l’autre côté chante l’harmonie.",
    switchQuestion: "Dois-je garder la même couleur pendant toute la session ?",
    switchAnswer: "Non. Si une chanson approche et que vous préférez chanter la mélodie ou l’harmonie sur cette chanson, vous pouvez changer pour la semaine. Au moment du spectacle, vous devrez vous placer au milieu pour passer d’un groupe à l’autre sans vous déplacer physiquement.",
    partQuestion: "Comment savoir quelle partie je chante ?",
    partAnswer: "Nous alternons chaque semaine : une semaine, le groupe Bleu chante la mélodie pendant que le groupe Rose chante l’harmonie ou les parties rythmiques; la semaine suivante, c’est l’inverse, donc le groupe Rose chante la mélodie pendant que le groupe Bleu chante l’harmonie ou les parties rythmiques. Nous alternons chaque semaine pour que les deux groupes aient leur tour à tout. Ce sera aussi indiqué sur la feuille de votre classeur et expliqué le jour où vous apprendrez la chanson. Au fil des semaines, vous connaîtrez le rythme.",
    binderMarksTitle: "REPÈRES DANS LE CLASSEUR",
    binderMarksIntro: "Cinq petits repères à dessiner au stylo sur votre feuille de paroles. Pas besoin de couleurs — Ailsa inscrit elle-même les couleurs dans votre classeur comme référence.",
    binderMarks: [
      { symbol: "↗ ↘", label: "Flèche diagonale à la fin d’une ligne", meaning: "la mélodie monte ou descend vers la ligne suivante." },
      { symbol: "+ −", label: "+ et -", meaning: "chantez ou commencez plus fort, chantez ou commencez plus doucement." },
      { symbol: "/", label: "/", meaning: "respirez ici." },
      { symbol: "~", label: "~", meaning: "tenez cette note plus longtemps." },
      { symbol: "○", label: "Cercle", meaning: "les passages difficiles à pratiquer à la maison avec l’enregistrement du vendredi." },
    ],
    practiceTitle: "PRATIQUE, CLASSEURS ET RESSOURCES",
    practice: [
      {
        question: "Devrais-je m’échauffer avant de venir à la répétition ?",
        answer: "Nous faisons un échauffement très léger de la voix et du corps à la répétition. Si vous souhaitez vous échauffer davantage, vous pouvez utiliser les ressources d’échauffement fournies sur YouTube. Si votre objectif est de renforcer votre voix, vous devriez faire des exercices vocaux tous les jours. Ce n’est pas nécessaire, mais cela vous aidera à chaque répétition hebdomadaire.",
      },
      {
        question: "Où puis-je obtenir les feuilles de paroles pour mon classeur ?",
        answer: "Les feuilles de paroles sont imprimées chaque semaine pour la chanson que nous travaillons, et celles des semaines précédentes sont également disponibles.",
      },
      {
        question: "Pourquoi ne puis-je pas avoir les ressources de toutes les chansons en même temps ?",
        answer: "Il est important d’apprendre la chanson ensemble pour que je puisse donner des indications sur la dynamique et que nous travaillions en groupe. Quand on apprend seul, on peut parfois prendre de mauvaises habitudes, et nous voulons essayer de l’éviter.",
      },
      {
        question: "Comment devrais-je utiliser les ressources ?",
        answer: "Toutes les ressources sont fournies le vendredi précédant la semaine où nous apprenons une chanson. Écoutez les enregistrements ou regardez les vidéos si vous en avez le temps (ce n’est pas nécessaire, mais cela vous aidera), et consultez les paroles du classeur et les diapositives simplement pour vous familiariser avec le matériel. Surtout, les ressources sont là pour vous permettre de pratiquer après avoir appris la chanson, avec toutes les indications, et de chanter avec moi ou avec la couleur opposée pour commencer à développer votre oreille. Tout est facultatif, rien n’est obligatoire.",
      },
    ],
    weeklyEmailsTitle: "Chaque semaine, vous recevrez 2 courriels de Club Choir :",
    weeklyEmails: [
      "Vendredi avant 12 h : dans ce courriel, vous recevrez une mise à jour ou des rappels pour la semaine suivante dans le message hebdomadaire et les annonces d’Ailsa, une description de la nouvelle chanson, des liens vers la vidéo que nous avons enregistrée ensemble, et un lien vers la page de ressources contenant les nouvelles ressources, dont les paroles du classeur, les diapositives et les enregistrements audio et vidéo.",
      "Le jour de la chorale, vous recevrez un courriel le matin avec des rappels généraux vous indiquant que la chorale a lieu ce soir; s’il y a des messages spéciaux, vous les recevrez le matin de la chorale.",
    ],
    resources: "Ouvrir les ressources chansons",
  },
};

const weekIcons = [Waves, RotateCcw, Music2, Mic2, Plus, TrendingUp];

const ColourText = ({ text }: { text: string }) => (
  <>
    {text.split(/(\bBlue\b|\bPink\b|\bBleu\b|\bRose\b)/g).map((part, index) => {
      const blue = part === "Blue" || part === "Bleu";
      const pink = part === "Pink" || part === "Rose";
      if (!blue && !pink) return <span key={index}>{part}</span>;
      return (
        <span
          key={index}
          className={`inline-flex rounded-md px-1.5 py-0.5 font-bold ${
            blue ? "bg-powder-blue-light text-foreground" : "bg-pink-light text-foreground"
          }`}
        >
          {part}
        </span>
      );
    })}
  </>
);

const SectionHeading = ({
  number,
  title,
  icon,
}: {
  number: string;
  title: string;
  icon: React.ReactNode;
}) => (
  <div className="mb-5 flex items-center gap-3">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-powder-blue-light text-foreground">
      {icon}
    </div>
    <div>
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary">{number}</p>
      <h2 className="font-heading text-xl font-bold leading-tight text-foreground sm:text-2xl">{title}</h2>
    </div>
  </div>
);

const HowWeLearn = () => {
  const { language } = useLanguage();
  const c = copy[language];

  return (
    <div className="bg-background px-4 py-10 sm:py-14">
      <PageMeta title={c.title} description={c.description} path="/how-we-learn" noindex />
      <div className="container mx-auto max-w-5xl px-0 sm:px-4">
        <Link
          to="/this-week"
          className="mb-7 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> {c.back}
        </Link>

        <header className="mb-10 text-center">
          <div className="mb-5 flex justify-center gap-2" aria-hidden="true">
            <span className="h-3 w-12 rounded-full bg-powder-blue" />
            <span className="h-3 w-12 rounded-full bg-pink" />
          </div>
          <h1 className="mx-auto max-w-4xl font-heading text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl">
            {c.title}
          </h1>
        </header>

        <nav aria-label={c.jumpLabel} className="mb-10">
          <p className="mb-3 text-center text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
            {c.jumpLabel}
          </p>
          <ol className="grid gap-2.5 sm:grid-cols-2">
            {c.jumpLinks.map((item, index) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`flex min-h-[48px] items-center gap-3 rounded-2xl border bg-card px-4 py-3 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted/50 ${
                    index % 2 === 0 ? "border-powder-blue/70" : "border-pink/35"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                      index % 2 === 0 ? "bg-powder-blue-light text-foreground" : "bg-pink-light text-primary"
                    }`}
                  >
                    {item.number}
                  </span>
                  <span className="leading-snug">{item.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-12 sm:space-y-16">
          <section aria-labelledby="weekly-routine">
            <div id="weekly-routine" className="scroll-mt-24">
              <SectionHeading number="01" title={c.weeklyTitle} icon={<Clock3 className="h-5 w-5" />} />
            </div>
            <p className="-mt-2 mb-5 leading-relaxed text-muted-foreground">
              {c.weeklyHours}
            </p>
            <ul className="grid gap-3">
              {c.weekly.map((item, index) => {
                const Icon = weekIcons[index];
                const blue = index % 2 === 0;
                return (
                  <li
                    key={item}
                    className={`flex items-start gap-4 rounded-2xl border p-4 sm:items-center sm:p-5 ${
                      blue ? "border-powder-blue/60 bg-powder-blue-light" : "border-pink/25 bg-pink-light"
                    }`}
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${blue ? "bg-powder-blue" : "bg-pink text-pink-foreground"}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <p className="pt-1 font-medium leading-relaxed text-foreground sm:pt-0">{item}</p>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="session-overview">
            <div id="session-overview" className="scroll-mt-24">
              <SectionHeading number="02" title={c.sessionTitle} icon={<CalendarDays className="h-5 w-5" />} />
            </div>
            <ol className="grid gap-3">
              {c.sessionWeeks.map(({ label, description }, index) => (
                <li key={label} className={`rounded-2xl border p-5 sm:p-6 ${index % 2 === 0 ? "border-powder-blue/60 bg-powder-blue-light" : "border-pink/25 bg-pink-light"}`}>
                  <h3 className="mb-2 font-heading text-lg font-bold text-foreground">{label}</h3>
                  <p className="leading-relaxed text-foreground">{description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="rehearsal-words">
            <div id="rehearsal-words" className="scroll-mt-24">
              <SectionHeading number="03" title={c.wordsTitle} icon={<BookOpen className="h-5 w-5" />} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {c.words.map(({ term, definition }, index) => (
                <article
                  key={term}
                  className={`rounded-2xl border border-border border-t-4 bg-card p-5 shadow-sm ${
                    index % 2 === 0 ? "border-t-powder-blue" : "border-t-pink"
                  } ${term === "Rhythmic part" || term === "Partie rythmique" ? "md:col-span-2" : ""}`}
                >
                  <h3 className="mb-2 font-heading text-lg font-bold text-foreground">{term}</h3>
                  <p className="leading-relaxed text-muted-foreground">{definition}</p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="four-colours">
            <div id="four-colours" className="scroll-mt-24">
              <SectionHeading number="04" title={c.coloursTitle} icon={<Palette className="h-5 w-5" />} />
            </div>
            <p className="-mt-2 mb-5 leading-relaxed text-muted-foreground">
              {c.coloursIntro}
            </p>
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="grid grid-cols-2">
                <div className="bg-powder-blue-light px-5 py-5 text-center sm:px-8">
                  <span className="inline-flex rounded-full bg-powder-blue px-5 py-1.5 font-heading text-lg font-bold text-powder-blue-foreground">
                    {language === "fr" ? "Bleu" : "Blue"}
                  </span>
                </div>
                <div className="bg-pink-light px-5 py-5 text-center sm:px-8">
                  <span className="inline-flex rounded-full bg-pink px-5 py-1.5 font-heading text-lg font-bold text-pink-foreground">
                    {language === "fr" ? "Rose" : "Pink"}
                  </span>
                </div>
              </div>
              <p className="p-6 text-lg leading-relaxed text-foreground sm:p-8">
                <ColourText text={c.groupColours} />
              </p>
              <div className="grid border-t border-border md:grid-cols-2">
                <div className="border-b border-border bg-yellow-light p-6 md:border-b-0 md:border-r">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full bg-yellow" />
                    <h3 className="font-heading text-lg font-bold text-yellow-foreground">{language === "fr" ? "Jaune" : "Yellow"}</h3>
                  </div>
                  <p className="leading-relaxed text-yellow-foreground">{c.yellow.replace(/^(Yellow|Jaune):\s*/, "")}</p>
                </div>
                <div className="bg-orange-light p-6">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full bg-orange" />
                    <h3 className="font-heading text-lg font-bold text-foreground">Orange</h3>
                  </div>
                  <p className="leading-relaxed text-foreground">{c.orange.replace(/^Orange:\s*/, "")}</p>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {[c.switchQuestion, c.partQuestion].map((question, index) => (
                <article key={question} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                  <div className={`mb-4 h-1.5 w-14 rounded-full ${index === 0 ? "bg-powder-blue" : "bg-pink"}`} />
                  <h3 className="mb-3 font-heading text-lg font-bold leading-snug text-foreground">{question}</h3>
                  <p className="leading-relaxed text-muted-foreground">
                    <ColourText text={index === 0 ? c.switchAnswer : c.partAnswer} />
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="binder-marks-heading">
            <div id="binder-marks" className="mb-5 scroll-mt-24">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-muted-foreground">05</p>
              <h2 id="binder-marks-heading" className="font-heading text-xl font-bold leading-tight text-foreground sm:text-2xl">
                {c.binderMarksTitle}
              </h2>
            </div>
            <p className="mb-5 leading-relaxed text-muted-foreground">{c.binderMarksIntro}</p>
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {c.binderMarks.map(({ symbol, label, meaning }) => (
                <li key={label} className="flex items-center gap-4 p-5 sm:gap-6 sm:p-6">
                  <span aria-hidden="true" className="w-20 shrink-0 text-center font-mono text-3xl font-semibold text-foreground">
                    {symbol}
                  </span>
                  <p className="leading-relaxed text-foreground">
                    <span className="font-bold">{label}:</span> {meaning}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="practice-resources">
            <div id="practice-resources" className="scroll-mt-24">
              <SectionHeading number="06" title={c.practiceTitle} icon={<FolderOpen className="h-5 w-5" />} />
            </div>
            <div className="space-y-4">
              {c.practice.map(({ question, answer }, index) => (
                <article key={question} className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7">
                  <div className="flex items-start gap-4">
                    <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${index % 2 === 0 ? "bg-powder-blue" : "bg-pink"}`} />
                    <div>
                      <h3 className="mb-3 font-heading text-lg font-bold leading-snug text-foreground">{question}</h3>
                      <p className="leading-relaxed text-muted-foreground">{answer}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-light text-primary">
                  <Mail className="h-5 w-5" />
                </span>
                <h3 className="pt-1 font-heading text-lg font-bold leading-snug text-foreground sm:text-xl">
                  {c.weeklyEmailsTitle}
                </h3>
              </div>
              <ul className="mt-5 grid gap-4">
                {c.weeklyEmails.map((email, index) => {
                  const Icon = index === 0 ? Mail : BellRing;
                  return (
                    <li
                      key={email}
                      className={`flex items-start gap-4 rounded-2xl border p-5 ${
                        index === 0 ? "border-powder-blue/60 bg-powder-blue-light" : "border-pink/25 bg-pink-light"
                      }`}
                    >
                      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${index === 0 ? "bg-powder-blue" : "bg-pink text-pink-foreground"}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <p className="leading-relaxed text-foreground">{email}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="mt-7 text-center">
              <Link
                to="/resources"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow transition-colors hover:bg-primary/90"
              >
                {c.resources} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default HowWeLearn;
