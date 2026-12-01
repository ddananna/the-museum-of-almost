import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Sparkles,
  BookOpen,
  Archive,
  Calendar,
  ArrowRight,
  ArrowLeft,
  Trash2,
  RotateCcw,
  Check,
  Search,
  Menu,
  X,
  Ticket,
  Camera,
  Mail,
  Stamp,
  Receipt,
  MapPin,
  Clock,
  MessageSquareQuote,
  GitBranch,
  Award,
} from 'lucide-react';

type Category = 'Love' | 'Career' | 'Travel' | 'Education' | 'Friendship' | 'Other';
type Rarity = 'Common' | 'Rare' | 'Legendary';
type ViewRoute = 'landing' | 'create' | 'explore' | 'collection' | 'museum' | 'daily';

interface Artifact {
  id: string;
  name: string;
  description: string;
  originTimeline: string;
  rarity: Rarity;
  kind: 'ticket' | 'photo' | 'letter' | 'stamp' | 'receipt';
  collectedAt?: string;
}

interface BranchChoice {
  id: 'A' | 'B';
  label: string;
  continuation: string;
}

interface AlternateReality {
  id: string;
  title: string;
  promptEvent: string;
  situation: string;
  category: Category;
  mood: string;
  location: string;
  year: number;
  emotionalTone: string;
  divergenceProbability: number;
  accentHex: string;
  imageUrl: string;
  shortStory: string;
  detailedStory: string;
  diaryEntry: string;
  messageFromSomeone: {
    sender: string;
    role: string;
    text: string;
  };
  artifacts: Artifact[];
  choices: [BranchChoice, BranchChoice];
  selectedChoiceId?: 'A' | 'B';
  createdAt: string;
}

interface StoredMuseumState {
  realities: AlternateReality[];
  collectedArtifacts: Artifact[];
  decisionsMade: number;
}

const STORAGE_KEY = 'museum_of_almost_state_v1';

const CATEGORIES: Category[] = ['Love', 'Career', 'Travel', 'Education', 'Friendship', 'Other'];
const MOODS = ['Melancholic', 'Electric', 'Serene', 'Bittersweet', 'Audacious', 'Quiet'];

const CURATED_IMAGES = [
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80',
];

const LOCATIONS_BY_CATEGORY: Record<Category, string[]> = {
  Love: ['Lisbon, Tram 28', 'Kyoto, Rainy Alley', 'Vienna, Night Conservatory', 'Reykjavik, Harbor Pier'],
  Career: ['Zurich, Design Lab', 'Tokyo, Architecture Studio', 'Montreal, Sound Archive', 'Oslo, Urban Observatory'],
  Travel: ['Trans-Siberian Sleeper', 'Patagonia, Wind Ridge', 'Tangier, Ferry Deck', 'Hokkaido, Winter Line'],
  Education: ['Bologna, Old Library', 'Delft, Optics Wing', 'Edinburgh, Astronomy Tower', 'Prague, Manuscript Room'],
  Friendship: ['Athens, Rooftop Terrace', 'Dublin, Late Bookstore', 'Naples, Coastal Promenade', 'Berlin, Courtyard Vinyl'],
  Other: ['Antwerp, Glass Arcade', 'Porto, River Mist', 'Geneva, Clockwork Vault', 'Bergen, Foggy Wharf'],
};

const ACCENTS = ['#C9A86A', '#9B87F5', '#4EA8DE', '#D81919'];

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function generateThreeRealities(
  eventText: string,
  situationText: string,
  category: Category,
  mood: string
): AlternateReality[] {
  const cleanEvent = eventText.trim();
  const cleanSit = situationText.trim() || 'A quiet fork where hesitation gave way to motion.';
  const seedBase = hashSeed(`${cleanEvent}|${cleanSit}|${category}|${mood}`);
  const locations = LOCATIONS_BY_CATEGORY[category];
  const nowIso = new Date().toISOString();

  const archetypes = [
    {
      suffix: 'The Immediate Leap',
      probRange: [18, 34],
      yearOffset: 3,
      tone: `Determined yet tender (${mood.toLowerCase()})`,
      accentIdx: 0,
      imgIdx: 0,
    },
    {
      suffix: 'The Slow Unfolding',
      probRange: [38, 62],
      yearOffset: 6,
      tone: `Reflective and luminous (${mood.toLowerCase()})`,
      accentIdx: 1,
      imgIdx: 2,
    },
    {
      suffix: 'The Uncharted Detour',
      probRange: [7, 19],
      yearOffset: 9,
      tone: `Surreal and unguarded (${mood.toLowerCase()})`,
      accentIdx: 2,
      imgIdx: 4,
    },
  ];

  return archetypes.map((arc, idx) => {
    const s = seedBase + idx * 9973;
    const id = `alt_${s.toString(36)}_${idx}`;
    const location = locations[(s + idx) % locations.length];
    const year = 2026 + arc.yearOffset;
    const prob =
      arc.probRange[0] + ((s >> 3) % (arc.probRange[1] - arc.probRange[0] + 1));
    const title = `${cleanEvent} — ${arc.suffix}`;

    const shortStory =
      idx === 0
        ? `Instead of stepping back when "${cleanEvent}" arrived, you said yes before doubt could form. By ${year} in ${location}, that single answer reshaped your daily cadence.`
        : idx === 1
        ? `Nothing changed overnight after "${cleanEvent}", yet a quiet current pulled your life toward ${location}. By ${year}, what once felt hypothetical became ordinary.`
        : `You took the version of "${cleanEvent}" no one else predicted. In ${location} in ${year}, the detour turned a fleeting impulse into an entire geography.`;

    const detailedStory = [
      `In this branch of the archive, "${cleanEvent}" did not remain a thought held behind closed doors. Context: ${cleanSit}`,
      `Living in ${location} in ${year}, the emotional register carries a ${arc.tone} weight. Every morning begins with the consequence of that choice—not as a grand cinematic miracle, but as a series of small rooms, conversations, and obligations that only exist because you moved first.`,
      `Visitors looking through this frame notice how easily a single decision becomes architecture: walls, habits, friendships, and quiet evenings built on top of one unmade hesitation in your own timeline.`,
    ].join('\n\n');

    const diaryEntry = `October 14, ${year} — ${location}. If someone from the old timeline saw the desk I sit at now, they would ask when the fear stopped deciding for me. Regarding "${cleanEvent}": I still remember the exact second the air felt different. I am not fearless here, only present in the life I actually chose.`;

    const artifacts: Artifact[] = [
      {
        id: `${id}_art_1`,
        name: `Departure Stub — ${location.split(',')[0]}`,
        description: `A slightly creased transit pass dated ${year}, kept inside a coat pocket since the week "${cleanEvent}" took hold.`,
        originTimeline: title,
        rarity: 'Common',
        kind: 'ticket',
      },
      {
        id: `${id}_art_2`,
        name: `Unsent Note on Heavy Stock`,
        description: `Drafted during a ${mood.toLowerCase()} evening in ${location}, never mailed because the conversation happened in person.`,
        originTimeline: title,
        rarity: 'Rare',
        kind: 'letter',
      },
      {
        id: `${id}_art_3`,
        name: `Archival Seal of ${year}`,
        description: `An embossed mark recording the exact inflection point where "${cleanEvent}" ceased to be an "almost".`,
        originTimeline: title,
        rarity: 'Legendary',
        kind: 'stamp',
      },
    ];

    return {
      id,
      title,
      promptEvent: cleanEvent,
      situation: cleanSit,
      category,
      mood,
      location,
      year,
      emotionalTone: arc.tone,
      divergenceProbability: prob,
      accentHex: ACCENTS[arc.accentIdx],
      imageUrl: CURATED_IMAGES[(s + arc.imgIdx) % CURATED_IMAGES.length],
      shortStory,
      detailedStory,
      diaryEntry,
      messageFromSomeone: {
        sender: idx === 0 ? 'Nadia K.' : idx === 1 ? 'Tomasz R.' : 'Maren L.',
        role:
          idx === 0
            ? 'Colleague & Late-Night Collaborator'
            : idx === 1
            ? 'Neighbor in ' + location.split(',')[0]
            : 'Archivist of Small Detours',
        text:
          idx === 0
            ? `You showed up when everyone else hesitated about "${cleanEvent}". Half the things we built here started because you didn't wait for permission.`
            : idx === 1
            ? `Still laugh thinking about how you ended up in ${location} after "${cleanEvent}". It looked reckless from the outside, yet it fits you like wool.`
            : `We logged this branch under ${category.toUpperCase()} because you took the narrow path. Tell me—do you ever miss the quieter version?`,
      },
      artifacts,
      choices: [
        {
          id: 'A',
          label: 'Stay the course and deepen the commitment',
          continuation: `By choosing to stay in ${location} past ${year}, the early uncertainty hardens into craft. You accept the trade-offs of "${cleanEvent}" without looking back at the unlived draft.`,
        },
        {
          id: 'B',
          label: 'Leave a door open to the road not taken',
          continuation: `Even inside this realized life, you keep a small margin for reversal. In ${year}, "${cleanEvent}" becomes a launchpad rather than a permanent cage.`,
        },
      ],
      createdAt: nowIso,
    };
  });
}

function getDailyExhibit(dateObj: Date): AlternateReality {
  const dayKey = `${dateObj.getFullYear()}-${dateObj.getMonth() + 1}-${dateObj.getDate()}`;
  const list = generateThreeRealities(
    'Sending the unedited letter at midnight',
    'Two cities separated by a train line and a week of silence.',
    'Love',
    'Bittersweet'
  );
  const idx = hashSeed(dayKey) % list.length;
  return {
    ...list[idx],
    id: `daily_${dayKey}`,
    title: `Daily Exhibit (${dayKey}): ${list[idx].title}`,
  };
}

function loadState(): StoredMuseumState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { realities: [], collectedArtifacts: [], decisionsMade: 0 };
    }
    const parsed = JSON.parse(raw);
    return {
      realities: Array.isArray(parsed.realities) ? parsed.realities : [],
      collectedArtifacts: Array.isArray(parsed.collectedArtifacts) ? parsed.collectedArtifacts : [],
      decisionsMade: typeof parsed.decisionsMade === 'number' ? parsed.decisionsMade : 0,
    };
  } catch {
    return { realities: [], collectedArtifacts: [], decisionsMade: 0 };
  }
}

function ArtifactIcon({ kind }: { kind: Artifact['kind'] }) {
  switch (kind) {
    case 'ticket':
      return <Ticket className="w-4 h-4" />;
    case 'photo':
      return <Camera className="w-4 h-4" />;
    case 'letter':
      return <Mail className="w-4 h-4" />;
    case 'receipt':
      return <Receipt className="w-4 h-4" />;
    default:
      return <Stamp className="w-4 h-4" />;
  }
}

export default function App() {
  const [route, setRoute] = useState<ViewRoute>('landing');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [state, setState] = useState<StoredMuseumState>(() => loadState());

  const [eventInput, setEventInput] = useState('');
  const [situationInput, setSituationInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<Category>('Career');
  const [moodInput, setMoodInput] = useState<string>('Bittersweet');
  const [formError, setFormError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedBatch, setGeneratedBatch] = useState<AlternateReality[]>([]);

  const [activeReality, setActiveReality] = useState<AlternateReality | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<Category | 'All'>('All');
  const [confirmReset, setConfirmReset] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const dailyExhibit = useMemo(() => getDailyExhibit(new Date()), []);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventInput.trim()) {
      setFormError('Please enter a decision, opportunity, or event that almost happened.');
      return;
    }
    setFormError(null);
    setIsGenerating(true);

    setTimeout(() => {
      const results = generateThreeRealities(
        eventInput,
        situationInput,
        categoryInput,
        moodInput
      );
      setGeneratedBatch(results);
      setState((prev) => ({
        ...prev,
        realities: [...results, ...prev.realities],
      }));
      setIsGenerating(false);
      showToast('Three alternate timelines synthesized into your archive.');
    }, 850);
  };

  const openReality = (item: AlternateReality) => {
    setActiveReality(item);
    setRoute('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const collectArtifact = (artifact: Artifact) => {
    const alreadyCollected = state.collectedArtifacts.some((a) => a.id === artifact.id);
    if (alreadyCollected) {
      showToast(`"${artifact.name}" is already in your vault.`);
      return;
    }
    const stamped: Artifact = { ...artifact, collectedAt: new Date().toISOString() };
    setState((prev) => ({
      ...prev,
      collectedArtifacts: [stamped, ...prev.collectedArtifacts],
    }));
    showToast(`Collected: ${artifact.name} (${artifact.rarity})`);
  };

  const chooseBranch = (choiceId: 'A' | 'B') => {
    if (!activeReality) return;
    const alreadyPicked = activeReality.selectedChoiceId === choiceId;
    const updated: AlternateReality = { ...activeReality, selectedChoiceId: choiceId };
    setActiveReality(updated);
    setState((prev) => ({
      ...prev,
      decisionsMade: alreadyPicked ? prev.decisionsMade : prev.decisionsMade + 1,
      realities: prev.realities.map((r) => (r.id === updated.id ? updated : r)),
    }));
    showToast('Timeline branch recorded.');
  };

  const deleteReality = (id: string) => {
    setState((prev) => ({
      ...prev,
      realities: prev.realities.filter((r) => r.id !== id),
    }));
    if (activeReality?.id === id) {
      setActiveReality(null);
      setRoute('museum');
    }
    showToast('Timeline removed from your museum.');
  };

  const resetAllData = () => {
    setState({ realities: [], collectedArtifacts: [], decisionsMade: 0 });
    setGeneratedBatch([]);
    setActiveReality(null);
    setConfirmReset(false);
    showToast('Personal museum reset to empty archive.');
  };

  const filteredRealities = useMemo(() => {
    return state.realities.filter((item) => {
      const matchesCat = filterCategory === 'All' || item.category === filterCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.promptEvent.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [state.realities, filterCategory, searchQuery]);

  const navItems: { id: ViewRoute; label: string; icon: React.ReactNode }[] = [
    { id: 'landing', label: 'Atrium', icon: <Compass className="w-4 h-4" /> },
    { id: 'create', label: 'Create Almost', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'daily', label: 'Daily Exhibit', icon: <Calendar className="w-4 h-4" /> },
    { id: 'collection', label: 'Artifacts', icon: <Archive className="w-4 h-4" /> },
    { id: 'museum', label: 'Personal Wing', icon: <BookOpen className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#05060A] text-slate-100 museum-grain relative flex flex-col">
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[520px] h-[520px] rounded-full bg-[#C9A86A]/10 blur-[140px]" />
        <div className="absolute top-1/3 right-1/6 w-[460px] h-[460px] rounded-full bg-[#9B87F5]/10 blur-[150px]" />
        <div className="absolute bottom-0 left-1/3 w-[480px] h-[480px] rounded-full bg-[#4EA8DE]/10 blur-[140px]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#05060A]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => setRoute('landing')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#C9A86A] group-hover:scale-125 transition-transform" />
            <span className="font-serif-editorial text-lg sm:text-xl tracking-wider text-slate-100">
              THE MUSEUM OF ALMOST
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = route === item.id || (route === 'explore' && item.id === 'create');
              return (
                <button
                  key={item.id}
                  onClick={() => setRoute(item.id)}
                  className={`px-3.5 py-2 rounded-full text-xs tracking-wide flex items-center gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#C9A86A]/15 text-[#E8D4A8] border border-[#C9A86A]/40'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg border border-white/10 text-slate-300 hover:bg-white/5"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/10 bg-[#080A12] px-4 py-3 space-y-1"
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setRoute(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-3 py-2.5 rounded-lg text-sm flex items-center gap-3 text-slate-200 hover:bg-white/5"
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
        <AnimatePresence mode="wait">
          {route === 'landing' && (
            <motion.section
              key="landing"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45 }}
              className="space-y-16"
            >
              <div className="py-12 sm:py-20 text-center max-w-3xl mx-auto space-y-6">
                <p className="text-xs uppercase tracking-[0.28em] text-[#C9A86A]">
                  Archive of Unlived Trajectories
                </p>
                <h1 className="font-serif-editorial text-5xl sm:text-7xl font-normal tracking-tight text-white leading-[1.04]">
                  THE MUSEUM OF ALMOST
                </h1>
                <p className="font-serif-editorial italic text-2xl sm:text-3xl text-[#E8D4A8]/90">
                  A museum of everything that could have been.
                </p>
                <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl mx-auto">
                  Every unmade call, missed train, or unspoken sentence leaves a shadow timeline. Enter the gallery to construct alternate branches of your own history, collect artifacts from parallel days, and inspect what almost happened.
                </p>

                <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setRoute('create')}
                    className="px-7 py-3.5 rounded-full bg-[#C9A86A] text-[#05060A] font-medium text-xs sm:text-sm tracking-[0.14em] uppercase flex items-center gap-2.5 shadow-lg shadow-[#C9A86A]/20 cursor-pointer"
                  >
                    ENTER THE MUSEUM
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                  <button
                    onClick={() => setRoute('daily')}
                    className="px-6 py-3.5 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.07] text-slate-200 text-xs sm:text-sm tracking-wide transition-colors cursor-pointer"
                  >
                    Today&apos;s Daily Exhibit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    tag: 'WING I · SYNTHESIS',
                    title: 'Three Parallel Branches',
                    desc: 'Turn a single "what if" into distinct timelines with locations, years, and divergence probabilities.',
                  },
                  {
                    tag: 'WING II · EVIDENCE',
                    title: 'Collectible Artifacts',
                    desc: 'Gather tickets, letters, and archival seals across Common, Rare, and Legendary tiers.',
                  },
                  {
                    tag: 'WING III · INFLECTION',
                    title: 'Interactive Story Forks',
                    desc: 'Step inside a world and choose how the continuation unfolds.',
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="p-6 rounded-2xl border border-white/10 bg-white/[0.025] backdrop-blur-md space-y-2.5"
                  >
                    <span className="text-[11px] tracking-[0.2em] text-[#9B87F5]">{card.tag}</span>
                    <h2 className="font-serif-editorial text-2xl text-white">{card.title}</h2>
                    <p className="text-sm text-slate-400 leading-relaxed">{card.desc}</p>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {route === 'create' && (
            <motion.section
              key="create"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="space-y-12"
            >
              <div className="max-w-2xl space-y-2">
                <span className="text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
                  Threshold Chamber
                </span>
                <h1 className="font-serif-editorial text-4xl sm:text-5xl text-white">
                  Create an Alternate Reality
                </h1>
                <p className="text-sm text-slate-400">
                  Describe a decision you almost made or an event that stopped just short of happening.
                </p>
              </div>

              <form
                onSubmit={handleGenerate}
                className="p-6 sm:p-8 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md space-y-6"
              >
                <div>
                  <label className="block text-xs uppercase tracking-[0.16em] text-slate-300 mb-2">
                    Decision or Event That Almost Happened *
                  </label>
                  <input
                    type="text"
                    value={eventInput}
                    onChange={(e) => setEventInput(e.target.value)}
                    placeholder="e.g., Taking the midnight train to Lisbon instead of staying"
                    className="w-full px-4 py-3 rounded-xl bg-[#090B14] border border-white/15 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.16em] text-slate-300 mb-2">
                    Situation &amp; Context
                  </label>
                  <textarea
                    rows={3}
                    value={situationInput}
                    onChange={(e) => setSituationInput(e.target.value)}
                    placeholder="Add details about who was involved, the season, or why it almost happened..."
                    className="w-full px-4 py-3 rounded-xl bg-[#090B14] border border-white/15 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.16em] text-slate-300 mb-2">
                      Category
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((cat) => (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => setCategoryInput(cat)}
                          className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                            categoryInput === cat
                              ? 'bg-[#C9A86A]/20 border-[#C9A86A] text-[#E8D4A8]'
                              : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.16em] text-slate-300 mb-2">
                      Emotional Mood
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {MOODS.map((m) => (
                        <button
                          type="button"
                          key={m}
                          onClick={() => setMoodInput(m)}
                          className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                            moodInput === m
                              ? 'bg-[#9B87F5]/20 border-[#9B87F5] text-purple-200'
                              : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {formError && (
                  <p className="text-sm text-rose-400 bg-rose-500/10 border border-rose-500/30 px-4 py-2.5 rounded-xl">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="px-7 py-3.5 rounded-full bg-[#C9A86A] hover:bg-[#d6b77b] disabled:opacity-60 text-[#05060A] font-medium text-xs sm:text-sm tracking-[0.14em] uppercase inline-flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {isGenerating ? 'SYNTHESIZING TIMELINES...' : 'REVEAL MY ALTERNATE LIVES'}
                </button>
              </form>

              {isGenerating && (
                <div className="p-10 rounded-2xl border border-white/10 bg-white/[0.02] text-center space-y-3">
                  <div className="w-8 h-8 border-2 border-[#C9A86A] border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="font-serif-editorial text-2xl text-[#E8D4A8]">
                    Calibrating unmade decisions...
                  </p>
                  <p className="text-xs text-slate-400">
                    Composing three distinct alternate realities from your prompt.
                  </p>
                </div>
              )}

              {!isGenerating && generatedBatch.length > 0 && (
                <div className="space-y-6">
                  <h2 className="font-serif-editorial text-3xl text-white">
                    Synthesized Alternate Realities
                  </h2>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {generatedBatch.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-44 object-cover"
                          />
                          <div className="p-5 space-y-3">
                            <div className="flex items-center justify-between text-xs text-slate-400">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-[#C9A86A]" />
                                {item.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#4EA8DE]" />
                                {item.year}
                              </span>
                            </div>
                            <h3 className="font-serif-editorial text-2xl text-white leading-snug">
                              {item.title}
                            </h3>
                            <p className="text-xs text-[#9B87F5]">{item.emotionalTone}</p>
                            <p className="text-sm text-slate-300 leading-relaxed">
                              {item.shortStory}
                            </p>
                          </div>
                        </div>

                        <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-white/10">
                          <span className="text-xs text-slate-400">
                            Divergence:{' '}
                            <strong className="text-slate-200">
                              {item.divergenceProbability}%
                            </strong>
                          </span>
                          <button
                            onClick={() => openReality(item)}
                            className="px-4 py-2 rounded-full bg-white/10 hover:bg-[#C9A86A] hover:text-[#05060A] text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer"
                          >
                            STEP INTO THIS LIFE
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.section>
          )}

          {route === 'explore' && activeReality && (
            <motion.section
              key="explore"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="space-y-10"
            >
              <button
                onClick={() => setRoute('create')}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-slate-400 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Threshold Chamber
              </button>

              <div className="rounded-2xl overflow-hidden border border-white/10 bg-white/[0.02]">
                <img
                  src={activeReality.imageUrl}
                  alt={activeReality.title}
                  className="w-full h-64 sm:h-96 object-cover"
                />
                <div className="p-6 sm:p-10 space-y-6">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#E8D4A8]">
                    <span className="px-3 py-1 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/30">
                      {activeReality.category}
                    </span>
                    <span>{activeReality.location}</span>
                    <span>·</span>
                    <span>Year {activeReality.year}</span>
                    <span>·</span>
                    <span>{activeReality.divergenceProbability}% Divergence</span>
                  </div>

                  <h1 className="font-serif-editorial text-4xl sm:text-5xl text-white">
                    {activeReality.title}
                  </h1>

                  <div className="space-y-4 text-slate-300 leading-relaxed whitespace-pre-line">
                    {activeReality.detailedStory}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <div className="p-5 rounded-xl border border-white/10 bg-[#090B14] space-y-2">
                      <div className="text-xs uppercase tracking-widest text-[#C9A86A]">
                        Alternate Diary Entry
                      </div>
                      <p className="font-serif-editorial italic text-lg text-slate-200 leading-relaxed">
                        &ldquo;{activeReality.diaryEntry}&rdquo;
                      </p>
                    </div>

                    <div className="p-5 rounded-xl border border-white/10 bg-[#090B14] space-y-2">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#4EA8DE]">
                        <MessageSquareQuote className="w-4 h-4" />
                        Message From Someone There
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        &ldquo;{activeReality.messageFromSomeone.text}&rdquo;
                      </p>
                      <p className="text-xs text-slate-400 pt-1">
                        — {activeReality.messageFromSomeone.sender},{' '}
                        {activeReality.messageFromSomeone.role}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="font-serif-editorial text-3xl text-white">
                  Artifacts in This Timeline
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {activeReality.artifacts.map((art) => {
                    const owned = state.collectedArtifacts.some((c) => c.id === art.id);
                    return (
                      <div
                        key={art.id}
                        className="p-5 rounded-2xl border border-white/10 bg-white/[0.03] flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1.5 text-[#E8D4A8]">
                              <ArtifactIcon kind={art.kind} />
                              {art.rarity}
                            </span>
                            {owned && (
                              <span className="inline-flex items-center gap-1 text-emerald-400">
                                <Check className="w-3.5 h-3.5" />
                                Collected
                              </span>
                            )}
                          </div>
                          <h3 className="font-serif-editorial text-xl text-white">{art.name}</h3>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            {art.description}
                          </p>
                        </div>

                        <button
                          onClick={() => collectArtifact(art)}
                          className="w-full py-2.5 rounded-xl border border-white/15 hover:border-[#C9A86A] text-xs uppercase tracking-wider text-slate-200 hover:text-[#E8D4A8] transition-colors cursor-pointer"
                        >
                          {owned ? 'In Artifact Vault' : 'Collect Artifact'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-6 sm:p-8 rounded-2xl border border-[#9B87F5]/30 bg-[#9B87F5]/[0.05] space-y-5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#9B87F5]">
                  <GitBranch className="w-4 h-4" />
                  Timeline Fork — Make a Decision
                </div>
                <h2 className="font-serif-editorial text-3xl text-white">
                  How does this version of you continue?
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeReality.choices.map((ch) => {
                    const selected = activeReality.selectedChoiceId === ch.id;
                    return (
                      <button
                        key={ch.id}
                        onClick={() => chooseBranch(ch.id)}
                        className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white'
                            : 'border-white/10 bg-[#090B14] text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <div className="text-xs uppercase tracking-wider text-[#C9A86A] mb-1">
                          Option {ch.id}
                        </div>
                        <div className="font-medium text-sm">{ch.label}</div>
                      </button>
                    );
                  })}
                </div>

                {activeReality.selectedChoiceId && (
                  <div className="p-4 rounded-xl bg-[#05060A]/80 border border-white/10 text-sm text-slate-200 leading-relaxed">
                    <span className="text-xs uppercase tracking-widest text-[#E8D4A8] block mb-1">
                      Continuation Unlocked
                    </span>
                    {
                      activeReality.choices.find(
                        (c) => c.id === activeReality.selectedChoiceId
                      )?.continuation
                    }
                  </div>
                )}
              </div>
            </motion.section>
          )}

          {route === 'collection' && (
            <motion.section
              key="collection"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              <div>
                <span className="text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
                  Curated Vault
                </span>
                <h1 className="font-serif-editorial text-4xl sm:text-5xl text-white">
                  Collected Artifacts ({state.collectedArtifacts.length})
                </h1>
              </div>

              {state.collectedArtifacts.length === 0 ? (
                <div className="p-12 rounded-2xl border border-white/10 bg-white/[0.02] text-center space-y-3">
                  <Award className="w-8 h-8 text-[#C9A86A] mx-auto" />
                  <h2 className="font-serif-editorial text-2xl text-white">
                    Your Artifact Vault is Empty
                  </h2>
                  <p className="text-sm text-slate-400 max-w-md mx-auto">
                    Explore a synthesized timeline or today&apos;s daily exhibit and collect tickets, letters, and archival seals.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {state.collectedArtifacts.map((art) => (
                    <div
                      key={art.id}
                      className="p-6 rounded-2xl border border-white/10 bg-white/[0.03] space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs text-[#E8D4A8]">
                        <span className="inline-flex items-center gap-1.5">
                          <ArtifactIcon kind={art.kind} />
                          {art.rarity}
                        </span>
                      </div>
                      <h2 className="font-serif-editorial text-2xl text-white">{art.name}</h2>
                      <p className="text-sm text-slate-300 leading-relaxed">{art.description}</p>
                      <p className="text-xs text-slate-500 pt-2 border-t border-white/10">
                        Origin: {art.originTimeline}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.section>
          )}

          {route === 'museum' && (
            <motion.section
              key="museum"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
                    Persistent Archive
                  </span>
                  <h1 className="font-serif-editorial text-4xl sm:text-5xl text-white">
                    Personal Museum
                  </h1>
                </div>

                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="px-4 py-2 rounded-full border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 text-xs inline-flex items-center gap-2 self-start cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Archive
                  </button>
                ) : (
                  <div className="flex items-center gap-2 bg-rose-950/50 border border-rose-500/40 px-4 py-2 rounded-full text-xs">
                    <span>Erase all realities &amp; artifacts?</span>
                    <button
                      onClick={resetAllData}
                      className="px-2.5 py-1 rounded bg-rose-600 text-white font-medium cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-1 text-slate-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.03]">
                  <div className="text-xs text-slate-400 uppercase tracking-wider">
                    Realities Discovered
                  </div>
                  <div className="font-serif-editorial text-4xl text-white mt-1">
                    {state.realities.length}
                  </div>
                </div>
                <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.03]">
                  <div className="text-xs text-slate-400 uppercase tracking-wider">
                    Artifacts Collected
                  </div>
                  <div className="font-serif-editorial text-4xl text-[#E8D4A8] mt-1">
                    {state.collectedArtifacts.length}
                  </div>
                </div>
                <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.03]">
                  <div className="text-xs text-slate-400 uppercase tracking-wider">
                    Decisions Made
                  </div>
                  <div className="font-serif-editorial text-4xl text-[#9B87F5] mt-1">
                    {state.decisionsMade}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search saved timelines by title, location, or event..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090B14] border border-white/15 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['All', ...CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFilterCategory(cat)}
                      className={`px-3 py-2 rounded-xl text-xs border cursor-pointer ${
                        filterCategory === cat
                          ? 'bg-[#C9A86A]/20 border-[#C9A86A] text-[#E8D4A8]'
                          : 'bg-white/[0.02] border-white/10 text-slate-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {filteredRealities.length === 0 ? (
                <div className="p-10 rounded-2xl border border-white/10 bg-white/[0.02] text-center space-y-2">
                  <p className="font-serif-editorial text-2xl text-white">
                    No matching timelines found
                  </p>
                  <p className="text-sm text-slate-400">
                    Create a new alternate reality to populate your personal museum.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredRealities.map((item) => (
                    <div
                      key={item.id}
                      className="p-6 rounded-2xl border border-white/10 bg-white/[0.03] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>
                            {item.category} · {item.location} · {item.year}
                          </span>
                          <button
                            onClick={() => deleteReality(item.id)}
                            aria-label="Delete timeline"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <h3 className="font-serif-editorial text-2xl text-white">{item.title}</h3>
                        <p className="text-sm text-slate-300 leading-relaxed">{item.shortStory}</p>
                      </div>

                      <button
                        onClick={() => openReality(item)}
                        className="self-start px-4 py-2 rounded-full bg-white/10 hover:bg-[#C9A86A] hover:text-[#05060A] text-xs uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Reopen Timeline
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.section>
          )}

          {route === 'daily' && (
            <motion.section
              key="daily"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              <div>
                <span className="text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
                  Deterministic Daily Seed · {new Date().toLocaleDateString()}
                </span>
                <h1 className="font-serif-editorial text-4xl sm:text-5xl text-white">
                  Daily Curated Exhibition
                </h1>
              </div>

              <div className="rounded-2xl overflow-hidden border border-white/10 bg-white/[0.03] grid grid-cols-1 lg:grid-cols-2">
                <img
                  src={dailyExhibit.imageUrl}
                  alt={dailyExhibit.title}
                  className="w-full h-72 lg:h-full object-cover"
                />
                <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="text-xs text-[#9B87F5] uppercase tracking-widest">
                      {dailyExhibit.location} · Year {dailyExhibit.year}
                    </div>
                    <h2 className="font-serif-editorial text-3xl text-white">
                      {dailyExhibit.title}
                    </h2>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {dailyExhibit.shortStory}
                    </p>
                  </div>

                  <button
                    onClick={() => openReality(dailyExhibit)}
                    className="px-6 py-3 rounded-full bg-[#C9A86A] text-[#05060A] font-medium text-xs uppercase tracking-[0.14em] self-start inline-flex items-center gap-2 cursor-pointer"
                  >
                    DISCOVER TODAY&apos;S EXHIBIT
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 border-t border-white/10 py-6 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>THE MUSEUM OF ALMOST — Local Archive &amp; Interactive Exhibition</span>
          <span>Persisted in LocalStorage · Zero API Keys Required</span>
        </div>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#111524] border border-[#C9A86A]/40 text-xs sm:text-sm text-[#E8D4A8] shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

