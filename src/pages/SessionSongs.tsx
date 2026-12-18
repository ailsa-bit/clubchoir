import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Music, FileText, BookOpen, Presentation, Download, Trash2, Upload,
  Loader2, Search, ArrowLeft, ChevronRight, ExternalLink, GripVertical, ChevronUp, ChevronDown,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/hooks/use-admin";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import SongAudioPlayer from "@/components/SongAudioPlayer";
import { trackResourceView } from "@/lib/trackResourceView";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CURRENT_SESSION, MONTREAL_SCHEDULE_NOTE, SESSION_SONGS } from "@/data/currentSession";
import { melodyGroupForWeek, partsHarmonyGroupForWeek, type HarmonyGroup } from "@/lib/song-harmony";

const SESSION = CURRENT_SESSION;
const WEEKS = SESSION_SONGS.map((s) => s.week);
const WEEK_TITLES: Record<number, string> = Object.fromEntries(SESSION_SONGS.map((s) => [s.week, s.title]));
const WEEK_ARTISTS: Record<number, string | null> = Object.fromEntries(SESSION_SONGS.map((s) => [s.week, s.artist]));
// Ailsa adds recordings and links as the session goes; none exist yet.
const SONG_YOUTUBE: Record<number, string> = {};

type ResourceType = "audio" | "lyrics" | "slides" | "sheet_music";

interface Row {
  id: string;
  song_name: string;
  resource_type: ResourceType;
  file_name: string;
  storage_path: string;
  week: number | null;
  part: string | null;
  sort_order: number;
  created_at: string;
}

const copy = {
  en: {
    title: "Winter/Spring 2027 Song Resources",
    intro: "The song list for the session, with the week each song is learned. Recordings, lyrics, slides and sheet music will appear under each song as they are added.",
    pickWeek: "Choose a week",
    week: "Week",
    backToWeeks: "Back to all weeks",
    backToWeek: "Back to Week",
    search: "Search a song…",
    empty: "Nothing uploaded for this week yet — check back soon.",
    noResults: "No songs match your search.",
    recordings: "Recordings",
    lyrics: "Lyrics binder",
    slides: "Lyric slides",
    sheet: "Sheet music",
    open: "Open",
    download: "Download",
    items: "items",
    songs: "songs",
    addFiles: "Add files",
    hideAdd: "Hide upload panel",
    songName: "Song name",
    fileKind: "What is this file?",
    chooseFiles: "Choose files",
    uploading: "Uploading…",
    deleteConfirm: "Delete {name}?",
    delete: "Delete",
    signInFirst: "Please sign in again to open this file.",
    loadFail: "Could not load the resources.",
    moveUp: "Move up",
    moveDown: "Move down",
    reorderHint: "Drag a file, or use the arrows, to change the order members see.",
    partsHarmony: "Parts/harmony",
    melody: "Melody",
    blue: "Blue",
    pink: "Pink",
  },
  fr: {
    title: "Ressources – session hiver/printemps 2027",
    intro: "Enregistrements, paroles, diapositives et partitions pour chaque semaine de la session.",
    pickWeek: "Choisissez une semaine",
    week: "Semaine",
    backToWeeks: "Retour à toutes les semaines",
    backToWeek: "Retour à la semaine",
    search: "Rechercher une chanson…",
    empty: "Rien n'a encore été téléversé pour cette semaine — revenez bientôt.",
    noResults: "Aucune chanson ne correspond à votre recherche.",
    recordings: "Enregistrements",
    lyrics: "Cahier de paroles",
    slides: "Diapositives",
    sheet: "Partitions",
    open: "Ouvrir",
    download: "Télécharger",
    items: "fichiers",
    songs: "chansons",
    addFiles: "Ajouter des fichiers",
    hideAdd: "Masquer le téléversement",
    songName: "Nom de la chanson",
    fileKind: "Type de fichier",
    chooseFiles: "Choisir des fichiers",
    uploading: "Téléversement…",
    deleteConfirm: "Supprimer {name} ?",
    delete: "Supprimer",
    signInFirst: "Veuillez vous reconnecter pour ouvrir ce fichier.",
    loadFail: "Impossible de charger les ressources.",
    moveUp: "Monter",
    moveDown: "Descendre",
    reorderHint: "Glissez un fichier ou utilisez les flèches pour changer l'ordre affiché aux membres.",
    partsHarmony: "Parties/harmonie",
    melody: "Mélodie",
    blue: "Bleu",
    pink: "Rose",
  },
};

const groupCardStyles: Record<HarmonyGroup, { card: string; badge: string }> = {
  blue: {
    card: "border-powder-blue/70 bg-powder-blue-light hover:border-powder-blue",
    badge: "bg-powder-blue text-powder-blue-foreground",
  },
  pink: {
    card: "border-pink/50 bg-pink-light hover:border-pink/70",
    badge: "bg-pink text-pink-foreground",
  },
};

const SessionSongs = () => {
  const { language } = useLanguage();
  const c = copy[language === "fr" ? "fr" : "en"];
  const { isAdmin, loading: adminLoading, user } = useAdmin();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeAudio, setActiveAudio] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadSong, setUploadSong] = useState("");
  const [uploadKind, setUploadKind] = useState<string>("audio");
  const [uploading, setUploading] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Record<ResourceType, boolean>>({
    audio: false,
    lyrics: false,
    slides: false,
    sheet_music: false,
  });

  const weekParam = params.get("week");
  const selectedWeek = weekParam && WEEKS.includes(Number(weekParam)) ? Number(weekParam) : null;

  const fetchRows = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("song_resources")
      .select("id, song_name, resource_type, file_name, storage_path, week, part, sort_order, created_at")
      .eq("session_label", SESSION)
      .order("week", { ascending: true })
      .order("sort_order", { ascending: true })
      .order("song_name", { ascending: true });
    if (error) {
      toast({ title: c.loadFail, description: error.message, variant: "destructive" });
    }
    setRows(((data as unknown) as Row[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchRows(); }, []);

  // Pre-fill the song name with this week's song for admin uploads
  useEffect(() => {
    if (selectedWeek) setUploadSong(WEEK_TITLES[selectedWeek] || "");
  }, [selectedWeek]);

  // Record page/week opens so admins can see what members use most
  useEffect(() => {
    if (selectedWeek) {
      trackResourceView({ page: SESSION, week: selectedWeek, song: WEEK_TITLES[selectedWeek] || null });
    } else {
      trackResourceView({ page: SESSION });
    }
  }, [selectedWeek]);

  const getSignedUrl = async (row: Row, forDownload: boolean): Promise<string | null> => {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (!token) {
      toast({ title: c.signInFirst, variant: "destructive" });
      return null;
    }
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-signed-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ storage_path: row.storage_path, file_name: forDownload ? row.file_name : undefined }),
    });
    const result = await res.json();
    if (!res.ok || !result.signedUrl) {
      toast({ title: c.loadFail, description: result.error, variant: "destructive" });
      return null;
    }
    return result.signedUrl;
  };

  const trackFile = (row: Row, event: "open" | "download" | "play") =>
    trackResourceView({
      page: SESSION,
      week: row.week,
      song: row.song_name,
      event,
      resourceType: row.resource_type,
      fileName: row.file_name,
    });

  const openFile = async (row: Row) => {
    const tab = window.open("", "_blank");
    trackFile(row, "open");
    const url = await getSignedUrl(row, false);
    if (!url) { tab?.close(); return; }
    if (tab) tab.location.href = url; else window.location.href = url;
  };

  const downloadFile = async (row: Row) => {
    // Open the tab inside the tap/click so iOS and Android never block it
    const tab = window.open("", "_blank");
    trackFile(row, "download");
    const url = await getSignedUrl(row, true);
    if (!url) { tab?.close(); return; }
    if (tab) {
      tab.location.href = url;
      return;
    }
    // Popup blocked: fall back to a same-gesture anchor
    const a = document.createElement("a");
    a.href = url;
    a.download = row.file_name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };


  const handleDelete = async (row: Row) => {
    if (!isAdmin) return;
    if (!confirm(c.deleteConfirm.replace("{name}", row.file_name))) return;

    await supabase.storage.from("song-resources").remove([row.storage_path]);
    const { error } = await supabase.from("song_resources").delete().eq("id", row.id);
    if (error) { toast({ title: error.message, variant: "destructive" }); return; }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast({ title: `${c.delete}: ${row.file_name}` });
  };

  // ---- Reordering (admins only) ----
  const persistOrder = async (ordered: Row[]) => {
    if (!isAdmin) return;
    const map = new Map(ordered.map((r, i) => [r.id, i]));

    setRows((prev) => {
      const next = prev.map((r) => (map.has(r.id) ? { ...r, sort_order: map.get(r.id) as number } : r));
      return next.sort(
        (a, b) => (a.week ?? 0) - (b.week ?? 0) || a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
      );
    });
    const results = await Promise.all(
      ordered.map((r, i) => supabase.from("song_resources").update({ sort_order: i } as never).eq("id", r.id))
    );
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      toast({ title: failed.error.message, variant: "destructive" });
      fetchRows();
    }
  };

  const moveRow = (list: Row[], index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (!isAdmin) return;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[index], next[j]] = [next[j], next[index]];
    persistOrder(next);
  };

  const dropOn = (list: Row[], targetIndex: number) => {
    if (!isAdmin) { setDragId(null); return; }
    const from = list.findIndex((r) => r.id === dragId);
    setDragId(null);
    if (from < 0 || from === targetIndex) return;
    const next = [...list];
    const [moved] = next.splice(from, 1);
    next.splice(targetIndex, 0, moved);
    persistOrder(next);
  };

  const renderReorderControls = (list: Row[], index: number) => (
    <span className="flex items-center gap-0.5 shrink-0">
      <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab hidden sm:block" />
      <button
        onClick={() => moveRow(list, index, -1)}
        disabled={index === 0}
        aria-label={c.moveUp}
        className="min-h-[36px] w-8 rounded-md border border-border inline-flex items-center justify-center disabled:opacity-30 active:scale-95 transition"
      >
        <ChevronUp className="w-4 h-4" />
      </button>
      <button
        onClick={() => moveRow(list, index, 1)}
        disabled={index === list.length - 1}
        aria-label={c.moveDown}
        className="min-h-[36px] w-8 rounded-md border border-border inline-flex items-center justify-center disabled:opacity-30 active:scale-95 transition"
      >
        <ChevronDown className="w-4 h-4" />
      </button>
    </span>
  );

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {

    const files = Array.from(e.target.files || []);
    if (!files.length || !uploadSong.trim() || !user || !selectedWeek) return;
    const type: ResourceType = uploadKind as ResourceType;
    const safeSong = uploadSong.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9\s-]/g, "").replace(/\s+/g, "-").toLowerCase();

    for (const file of files) {
      setUploading(file.name);
      // Keep the original file name so members see and download exactly what was uploaded
      const safeFileName = file.name
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9._-]+/g, "-");
      const path = `${SESSION}/week-${selectedWeek}/${safeSong}/${Date.now()}-${safeFileName}`;
      const { error: storageError } = await supabase.storage.from("song-resources").upload(path, file);
      if (storageError) { toast({ title: storageError.message, variant: "destructive" }); continue; }
      const { error: dbError } = await supabase.from("song_resources").insert({
        song_name: uploadSong.trim(), resource_type: type, part: null, week: selectedWeek,
        session_label: SESSION, file_name: file.name, storage_path: path,
        location: "all", uploaded_by: user.id,
      } as never);
      if (dbError) toast({ title: dbError.message, variant: "destructive" });
    }
    setUploading(null);
    e.target.value = "";
    fetchRows();
  };

  const weekRows = useMemo(
    () => rows.filter((r) => r.week === selectedWeek),
    [rows, selectedWeek]
  );

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const seen = new Map<string, number>();
    for (const r of rows) {
      if (r.song_name.toLowerCase().includes(q) && r.week) seen.set(`${r.week}|${r.song_name}`, r.week);
    }
    return Array.from(seen.keys()).map((k) => {
      const [w, name] = k.split("|");
      return { week: Number(w), name };
    });
  }, [rows, search]);

  const goWeek = (w: number) => setParams({ week: String(w) });
  const goWeeks = () => setParams({});

  const groupName = (group: HarmonyGroup) => c[group];
  const groupLabelSeparator = language === "fr" ? " : " : ": ";
  const renderGroupLabels = (week: number) => (
    <span className="mt-3 block space-y-1 border-t border-foreground/10 pt-2 text-xs font-semibold text-foreground">
      <span className="block">{c.partsHarmony}{groupLabelSeparator}{groupName(partsHarmonyGroupForWeek(week))}</span>
      <span className="block">{c.melody}{groupLabelSeparator}{groupName(melodyGroupForWeek(week))}</span>
    </span>
  );

  const renderBackBar = (onClick: () => void, label: string) => (
    <div className="sticky top-0 z-20 -mx-4 px-4 py-2 bg-background/95 backdrop-blur border-b border-border mb-5">
      <button
        onClick={onClick}
        className="inline-flex items-center gap-2 min-h-[44px] px-3 -ml-3 rounded-lg text-sm font-semibold text-primary hover:bg-muted active:scale-95 transition"
      >
        <ArrowLeft className="w-4 h-4" /> {label}
      </button>
    </div>
  );

  const typeMeta: Record<ResourceType, { icon: JSX.Element; label: string; bg: string; text: string }> = {
    audio: { icon: <Music className="w-4 h-4" />, label: c.recordings, bg: "bg-[hsl(var(--pink-light))]", text: "text-[hsl(var(--pink))]" },
    lyrics: { icon: <FileText className="w-4 h-4" />, label: c.lyrics, bg: "bg-[hsl(var(--aqua-light))]", text: "text-[hsl(var(--aqua))]" },
    slides: { icon: <Presentation className="w-4 h-4" />, label: c.slides, bg: "bg-[hsl(var(--lime-light))]", text: "text-[hsl(var(--lime-foreground))]" },
    sheet_music: { icon: <BookOpen className="w-4 h-4" />, label: c.sheet, bg: "bg-[hsl(var(--purple-light))]", text: "text-[hsl(var(--purple))]" },
  };

  const renderFileRow = (row: Row, label: string, list: Row[], index: number) => (
    <div
      key={row.id}
      draggable={isAdmin}
      onDragStart={() => setDragId(row.id)}
      onDragOver={(e) => { if (isAdmin && dragId && dragId !== row.id) e.preventDefault(); }}
      onDrop={(e) => { e.preventDefault(); if (isAdmin && dragId) dropOn(list, index); }}
      onDragEnd={() => setDragId(null)}
      className={`rounded-lg border border-border p-2.5 ${typeMeta[row.resource_type].bg} ${dragId === row.id ? "opacity-50" : ""}`}
    >
      <div className="flex items-start gap-2">
        {isAdmin && renderReorderControls(list, index)}
        <span className="min-w-0 flex-1 text-sm break-words">{label}</span>
      </div>
      <div className="flex items-center gap-2 mt-2">
        <button onClick={() => openFile(row)} className="min-h-[44px] px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center gap-1.5 active:scale-95 transition">
          <ExternalLink className="w-3.5 h-3.5" /> {c.open}
        </button>
        <button onClick={() => downloadFile(row)} aria-label={c.download} title={c.download} className="min-h-[44px] w-11 rounded-lg border border-border bg-background/70 inline-flex items-center justify-center active:scale-95 transition">
          <Download className="w-4 h-4" />
        </button>
        <span className="flex-1" />
        {isAdmin && (
          <button onClick={() => handleDelete(row)} aria-label={c.delete} title={c.delete} className="min-h-[44px] w-11 rounded-lg border border-destructive/40 bg-background/70 text-destructive inline-flex items-center justify-center active:scale-95 transition">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );



  const renderSongDetail = ({ items }: { name: string; items: Row[] }) => {
    const audio = items.filter((r) => r.resource_type === "audio");
    const lyrics = items.filter((r) => r.resource_type === "lyrics");
    const slides = items.filter((r) => r.resource_type === "slides");
    const sheets = items.filter((r) => r.resource_type === "sheet_music");

    const sectionGroups: { key: ResourceType; list: Row[] }[] = [
      { key: "audio", list: audio },
      { key: "lyrics", list: lyrics },
      { key: "slides", list: slides },
      { key: "sheet_music", list: sheets },
    ];

    return (
      <div className="space-y-4">
        {isAdmin && items.length > 1 && (
          <p className="text-xs text-muted-foreground">{c.reorderHint}</p>
        )}

        {sectionGroups.map(({ key, list }) => {
          if (list.length === 0) return null;
          const meta = typeMeta[key];
          const isOpen = openSections[key];
          return (
            <Collapsible
              key={key}
              open={isOpen}
              onOpenChange={(open) => setOpenSections((prev) => ({ ...prev, [key]: open }))}
              className="rounded-xl border border-border bg-card overflow-hidden"
            >
              <CollapsibleTrigger asChild>
                <button
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-muted/50 ${meta.bg}`}
                >
                  <span className="flex items-center gap-2">
                    <span className={meta.text}>{meta.icon}</span>
                    <span className={`text-sm font-semibold uppercase tracking-wide ${meta.text}`}>
                      {meta.label}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-muted-foreground hidden sm:inline">{list.length} {c.items}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </span>
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="p-3 space-y-2 bg-background/60">
                  {key === "audio" ? (
                    audio.map((r, i) => (
                      <div
                        key={r.id}
                        draggable={isAdmin}
                        onDragStart={() => setDragId(r.id)}
                        onDragOver={(e) => { if (isAdmin && dragId && dragId !== r.id) e.preventDefault(); }}
                        onDrop={(e) => { e.preventDefault(); if (isAdmin && dragId) dropOn(audio, i); }}
                        onDragEnd={() => setDragId(null)}
                        className={`flex items-start gap-2 ${dragId === r.id ? "opacity-50" : ""}`}
                      >
                        {isAdmin && <div className="pt-2">{renderReorderControls(audio, i)}</div>}
                        <div className="min-w-0 flex-1">
                          <SongAudioPlayer
                            id={r.id}
                            label={r.file_name}
                            activeId={activeAudio}
                            onActivate={(nextId) => { if (nextId === r.id && activeAudio !== r.id) trackFile(r, "play"); setActiveAudio(nextId); }}
                            loadUrl={() => getSignedUrl(r, false)}
                            onDownload={() => downloadFile(r)}
                            downloadLabel={c.download}
                            isAdmin={isAdmin}
                            onDelete={() => handleDelete(r)}
                            deleteLabel={c.delete}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    list.map((r, i) => renderFileRow(r, r.file_name, list, i))
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>
    );
  };

  const renderUploadPanel = () => (
    <div className="rounded-xl border border-border bg-card p-4 mb-6 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold text-muted-foreground">{c.songName}</span>
          <input
            value={uploadSong}
            onChange={(e) => setUploadSong(e.target.value)}
            list="song-suggestions"
            className="mt-1 w-full min-h-[44px] rounded-lg border border-input bg-background px-3"
          />
          <datalist id="song-suggestions">
            {Array.from(new Set(rows.map((r) => r.song_name))).map((n) => <option key={n} value={n} />)}
          </datalist>
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-muted-foreground">{c.fileKind}</span>
          <select
            value={uploadKind}
            onChange={(e) => setUploadKind(e.target.value)}
            className="mt-1 w-full min-h-[44px] rounded-lg border border-input bg-background px-3"
          >
            <option value="audio">{c.recordings}</option>
            <option value="lyrics">{c.lyrics}</option>
            <option value="slides">{c.slides}</option>
            <option value="sheet_music">{c.sheet}</option>
          </select>
        </label>
      </div>
      {uploading ? (
        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" /> {c.uploading} {uploading}
        </p>
      ) : (
        <label className={`inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg text-sm font-semibold cursor-pointer ${uploadSong.trim() ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground pointer-events-none"}`}>
          <Upload className="w-4 h-4" /> {c.chooseFiles}
          <input type="file" multiple className="hidden" onChange={handleUpload} />
        </label>
      )}
    </div>
  );

  if (loading || adminLoading) {
    return <div className="py-20 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" /></div>;
  }

  return (
    <div className="py-8 px-4">
      <Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>
      <div className="container mx-auto max-w-3xl">
        {/* Week view: one song per week, files shown right away */}
        {selectedWeek ? (
          <>
            {renderBackBar(goWeeks, c.backToWeeks)}
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{c.week} {selectedWeek}</p>
            <h1 className="text-3xl font-heading font-bold mb-1">{WEEK_TITLES[selectedWeek]}</h1>
            {SONG_YOUTUBE[selectedWeek] && (
              <a href={SONG_YOUTUBE[selectedWeek]} target="_blank" rel="noopener noreferrer" className="mb-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:opacity-90 transition">
                <ExternalLink className="w-4 h-4" /> {language === "fr" ? "Enregistrement d'Ailsa sur YouTube" : "Ailsa's recording on YouTube"}
              </a>
            )}
            <p className="text-muted-foreground mb-6">{weekRows.length} {c.items}</p>
            {isAdmin && (
              <>
                <button onClick={() => setShowUpload((s) => !s)} className="mb-3 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-secondary text-secondary-foreground text-sm font-semibold">
                  <Upload className="w-4 h-4" /> {showUpload ? c.hideAdd : c.addFiles}
                </button>
                {showUpload && renderUploadPanel()}
              </>
            )}
            {weekRows.length === 0 ? (
              <p className="text-muted-foreground py-10 text-center">{c.empty}</p>
            ) : (
              renderSongDetail({ name: WEEK_TITLES[selectedWeek], items: weekRows })
            )}
            <div className="mt-8">
              <button onClick={goWeeks} className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-border text-sm font-semibold">
                <ArrowLeft className="w-4 h-4" /> {c.backToWeeks}
              </button>
            </div>
          </>
        ) : (

          <>
            <h1 className="text-3xl font-heading font-bold mb-2">{c.title}</h1>
            <p className="text-muted-foreground mb-6">{c.intro}</p>

            <p className="mb-6 rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm text-foreground/90 leading-relaxed">
              Weeks 11, 12 and 13 are review weeks, and Week 14 is show night. {MONTREAL_SCHEDULE_NOTE}
            </p>

            <div className="relative mb-6">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={c.search}
                className="w-full min-h-[48px] rounded-xl border border-input bg-background pl-10 pr-3"
              />
            </div>

            {search.trim() ? (
              searchResults.length === 0 ? (
                <p className="text-muted-foreground py-6 text-center">{c.noResults}</p>
              ) : (
                <div className="space-y-3">
                  {searchResults.map((r) => {
                    const group = partsHarmonyGroupForWeek(r.week);
                    return (
                      <button
                        key={`${r.week}-${r.name}`}
                        data-testid={`search-song-card-${r.week}`}
                        data-harmony-group={group}
                        onClick={() => goWeek(r.week)}
                        className={`w-full text-left rounded-xl border-2 p-4 flex items-center gap-3 transition ${groupCardStyles[group].card}`}
                      >
                        <Music className="w-5 h-5 text-foreground shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold truncate">{r.name}</span>
                          <span className="block text-xs text-muted-foreground">{c.week} {r.week}</span>
                          {renderGroupLabels(r.week)}
                        </span>
                        <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )
            ) : (
              <>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">{c.pickWeek}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {WEEKS.map((w) => {
                    const count = rows.filter((r) => r.week === w).length;
                    const group = partsHarmonyGroupForWeek(w);
                    return (
                      <div
                        key={w}
                        data-testid={`song-card-${w}`}
                        data-harmony-group={group}
                        className={`rounded-xl border-2 p-4 text-left min-h-[88px] active:scale-[.98] transition ${groupCardStyles[group].card}`}
                      >
                        <button onClick={() => goWeek(w)} className="block w-full text-left">
                          <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${groupCardStyles[group].badge}`}>{c.week} {w}</span>
                          <span className="block text-lg font-heading font-bold leading-tight mt-2">{WEEK_TITLES[w]}</span>
                          {WEEK_ARTISTS[w] && <span className="block text-sm text-muted-foreground">{WEEK_ARTISTS[w]}</span>}
                          {renderGroupLabels(w)}
                          <span className="block text-xs text-muted-foreground mt-2">
                            {count > 0 ? `${count} ${c.items}` : "—"}
                          </span>
                        </button>
                        {SONG_YOUTUBE[w] && (
                          <a
                            href={SONG_YOUTUBE[w]}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> {language === "fr" ? "Enregistrement d'Ailsa sur YouTube" : "Ailsa's recording on YouTube"}
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/resources/archive" className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-border text-sm font-semibold">
                Past sessions archive <ChevronRight className="w-4 h-4" />
              </Link>
              <Link to="/this-week" className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-border text-sm font-semibold">
                <ArrowLeft className="w-4 h-4" /> {language === "fr" ? "Retour à Ma chorale" : "Back to My Choir"}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SessionSongs;
