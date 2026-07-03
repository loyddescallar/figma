import { useState } from "react";
import {
  Tv, Search, X, Tv2, Newspaper, Film, Trophy,
  Baby, BookOpen, Church, ShoppingBag, Radio as RadioIcon,
  LayoutGrid, ChevronRight, Info, TrendingUp, Layers, CircleDollarSign, Star,
} from "lucide-react";
import { useAppStore } from "../data/store";

// ─────────────────────────────────────────────────────────────
// EXACT OFFICIAL CHANNEL DATA from src/data/prepaidPlans.js
// ─────────────────────────────────────────────────────────────

const base200 = [
  { name: "PTV",                    category: "News" },
  { name: "TV5",                    category: "Entertainment" },
  { name: "One Sports",             category: "Sports" },
  { name: "GMA",                    category: "Entertainment" },
  { name: "GTV",                    category: "Entertainment" },
  { name: "CNN Philippines",        category: "News" },
  { name: "IBC 13",                 category: "Entertainment" },
  { name: "Net 25",                 category: "Entertainment" },
  { name: "A2Z",                    category: "Entertainment" },
  { name: "Solar Flix",             category: "Movies" },
  { name: "RJTV",                   category: "Entertainment" },
  { name: "ALL TV",                 category: "Entertainment" },
  { name: "Tap Movies",             category: "Movies" },
  { name: "Thrill",                 category: "Movies" },
  { name: "Paramount Network",      category: "Movies" },
  { name: "HITS Movies",            category: "Movies" },
  { name: "BuKo",                   category: "Entertainment" },
  { name: "Sari-Sari Channel",      category: "Entertainment" },
  { name: "Kapamilya Channel",      category: "Entertainment" },
  { name: "Celestial Movies Pinoy", category: "Movies" },
  { name: "Pinoy Box Office",       category: "Movies" },
  { name: "Viva Cinema",            category: "Movies" },
  { name: "Cinemo",                 category: "Movies" },
  { name: "Jeepney TV",             category: "Entertainment" },
  { name: "Tagalized Movie Channel",category: "Movies" },
  { name: "One PH",                 category: "News" },
  { name: "One News",               category: "News" },
  { name: "One News HD",            category: "News" },
  { name: "DZRH News TV",           category: "News" },
  { name: "Al Jazeera TV",          category: "News" },
  { name: "Rock Entertainment",     category: "Entertainment" },
  { name: "AXN",                    category: "Entertainment" },
  { name: "Rock Extreme",           category: "Entertainment" },
  { name: "Lifetime",               category: "Entertainment" },
  { name: "TAP TV",                 category: "Entertainment" },
  { name: "Telenovela Channel",     category: "Entertainment" },
  { name: "Lotus Macau",            category: "Entertainment" },
  { name: "KIX HD",                 category: "Entertainment" },
  { name: "Warner TV HD",           category: "Entertainment" },
  { name: "HITS HD",                category: "Entertainment" },
  { name: "Knowledge Channel",      category: "Educational" },
  { name: "DepEd TV",               category: "Educational" },
  { name: "BBC Earth HD",           category: "Educational" },
  { name: "TVUP",                   category: "Educational" },
  { name: "Outdoor Channel",        category: "Educational" },
  { name: "Xtreme Pinoy",           category: "Others" },
  { name: "Horse Racing",           category: "Sports" },
  { name: "CLTV36",                 category: "Others" },
  { name: "Word of God",            category: "Religious" },
  { name: "INC TV",                 category: "Religious" },
  { name: "EWTN",                   category: "Religious" },
  { name: "UNTV",                   category: "Religious" },
  { name: "Light TV 33",            category: "Religious" },
  { name: "GCTV",                   category: "Religious" },
  { name: "Sonshine TV",            category: "Religious" },
  { name: "TV Maria",               category: "Religious" },
  { name: "TV Shop Philippines",    category: "Shopping" },
  { name: "DZRH AM",                category: "Radio" },
  { name: "90.7 Love Radio",        category: "Radio" },
  { name: "101.1 Yes FM",           category: "Radio" },
  { name: "89.9 Magic",             category: "Radio" },
  { name: "99.5 Play FM",           category: "Radio" },
  { name: "92.3 News FM",           category: "Radio" },
  { name: "GV FM (Angeles)",        category: "Radio" },
  { name: "102.7 Star FM",          category: "Radio" },
  { name: "93.9 iFM",               category: "Radio" },
  { name: "DZXL 558 AM",            category: "Radio" },
  { name: "93.1 RX FM",             category: "Radio" },
  { name: "Catholic Media Network", category: "Radio" },
  { name: "Edge Radio",             category: "Radio" },
  { name: "Radio Veritas 846",      category: "Radio" },
  { name: "98.7 DZFE",              category: "Radio" },
  { name: "Radio Maria",            category: "Radio" },
  { name: "104.3 FM",               category: "Radio" },
  { name: "FMR",                    category: "Radio" },
];

const load300Extra = [
  { name: "Cartoon Network",        category: "Kids" },
  { name: "Boomerang",              category: "Kids" },
  { name: "Nickelodeon",            category: "Kids" },
  { name: "Animal Planet",          category: "Educational" },
  { name: "Discovery Channel",      category: "Educational" },
  { name: "Nat Geo",                category: "Educational" },
  { name: "History Channel",        category: "Educational" },
  { name: "NBA TV",                 category: "Sports" },
  { name: "EuroSport",              category: "Sports" },
  { name: "Crime + Investigation",  category: "Entertainment" },
  { name: "KBS World",              category: "Entertainment" },
  { name: "Asian Food Network",     category: "Entertainment" },
];

const load450Extra = [
  { name: "HBO",                    category: "Movies" },
  { name: "HBO Family",             category: "Movies" },
  { name: "HBO Hits",               category: "Movies" },
  { name: "HBO Signature",          category: "Movies" },
  { name: "Cinemax",                category: "Movies" },
  { name: "Animax",                 category: "Kids" },
  { name: "Nick Jr.",               category: "Kids" },
  { name: "Disney Channel",         category: "Kids" },
  { name: "Disney Junior",          category: "Kids" },
  { name: "Cartoonito",             category: "Kids" },
  { name: "Fox News",               category: "News" },
  { name: "Bloomberg",              category: "News" },
  { name: "TLC",                    category: "Entertainment" },
  { name: "Discovery Asia",         category: "Educational" },
  { name: "TAP Sports",             category: "Sports" },
  { name: "Premier Football",       category: "Sports" },
  { name: "HGTV",                   category: "Entertainment" },
  { name: "Food Network",           category: "Entertainment" },
];

const load500Extra = [
  { name: "HBO HD",                 category: "Movies" },
  { name: "HBO Family HD",          category: "Movies" },
  { name: "Cinemax HD",             category: "Movies" },
  { name: "Sony Channel",           category: "Entertainment" },
  { name: "AXN HD",                 category: "Entertainment" },
  { name: "Universal Channel",      category: "Entertainment" },
  { name: "Comedy Central",         category: "Entertainment" },
  { name: "MTV",                    category: "Entertainment" },
  { name: "Discovery HD",           category: "Educational" },
  { name: "Nat Geo Wild",           category: "Educational" },
  { name: "National Geographic HD", category: "Educational" },
  { name: "Fox Sports",             category: "Sports" },
  { name: "TAP Sports HD",          category: "Sports" },
  { name: "KIX",                    category: "Entertainment" },
];

const load600Extra = [
  { name: "HITS",                   category: "Entertainment" },
  { name: "HITS Now",               category: "Entertainment" },
  { name: "ROCK Action",            category: "Entertainment" },
  { name: "Lifetime HD",            category: "Entertainment" },
  { name: "Warner TV",              category: "Entertainment" },
  { name: "TAP Movies HD",          category: "Movies" },
  { name: "TAP Action Flix",        category: "Movies" },
  { name: "TAP Mystery",            category: "Movies" },
  { name: "History HD",             category: "Educational" },
  { name: "Metro Channel",          category: "Entertainment" },
  { name: "Asianovela Channel",     category: "Entertainment" },
  { name: "NickToons",              category: "Kids" },
  { name: "MTV Live",               category: "Entertainment" },
  { name: "Premier Sports",         category: "Sports" },
  { name: "Premier Sports 2",       category: "Sports" },
];

const load800Extra = [
  { name: "Paramount Network HD",   category: "Entertainment" },
  { name: "Discovery Turbo",        category: "Educational" },
  { name: "Outdoor Channel HD",     category: "Educational" },
  { name: "CNN International",      category: "News" },
  { name: "BBC News",               category: "News" },
  { name: "Cartoon Network HD",     category: "Kids" },
  { name: "Nickelodeon HD",         category: "Kids" },
  { name: "Animax HD",              category: "Kids" },
  { name: "HBO Go Access",          category: "Movies" },
  { name: "Thrill HD",              category: "Movies" },
  { name: "Korean Dramas HD",       category: "Entertainment" },
  { name: "AXN Asia HD",            category: "Entertainment" },
  { name: "NBA TV HD",              category: "Sports" },
  { name: "TAP Sports 2 HD",        category: "Sports" },
  { name: "Golf Channel",           category: "Sports" },
];

const load1000Extra = [
  { name: "HBO Hits HD",            category: "Movies" },
  { name: "Cinemax HD",             category: "Movies" },
  { name: "FOX Movies",             category: "Movies" },
  { name: "FOX Action Movies",      category: "Movies" },
  { name: "KIX HD",                 category: "Entertainment" },
  { name: "AXN HD",                 category: "Entertainment" },
  { name: "Discovery Channel HD",   category: "Educational" },
  { name: "Nat Geo HD",             category: "Educational" },
  { name: "Nat Geo Wild HD",        category: "Educational" },
  { name: "BBC Earth HD",           category: "Educational" },
  { name: "History HD",             category: "Educational" },
  { name: "MTV HD",                 category: "Entertainment" },
  { name: "Animax HD",              category: "Kids" },
  { name: "Nickelodeon HD",         category: "Kids" },
  { name: "Disney Channel HD",      category: "Kids" },
  { name: "NBA Premium HD",         category: "Sports" },
  { name: "Premier Sports HD",      category: "Sports" },
  { name: "Fight Sports HD",        category: "Sports" },
  { name: "BeIN Sports",            category: "Sports" },
  { name: "Golf Channel HD",        category: "Sports" },
];

// ─────────────────────────────────────────────────────────────
// OFFICIAL PLANS  (merged exactly as in prepaidPlans.js)
// Load 100 & 175 are PHASED OUT — no longer available in market
// Active plans: 200, 300, 450, 500, 600, 800, 1000
// ─────────────────────────────────────────────────────────────
type Channel = { name: string; category: string };

type Plan = {
  id: string;
  code: string;
  name: string;
  amount: number;
  description: string;
  validity_days: number;
  channels: Channel[];
};

const officialPlans: Plan[] = [
  {
    id: "200", code: "REG200", name: "Load 200", amount: 200,
    validity_days: 30,
    description: "Balanced value. Strong channel variety including news, entertainment, movies, educational, religious, and radio.",
    channels: base200,
  },
  {
    id: "300", code: "REG300", name: "Load 300", amount: 300,
    validity_days: 30,
    description: "Everything in Load 200 plus kids, documentary, and sports channels like NBA TV.",
    channels: [...base200, ...load300Extra],
  },
  {
    id: "450", code: "REG450", name: "Load 450", amount: 450,
    validity_days: 30,
    description: "Adds HBO, Disney, Animax, Fox News, Bloomberg, Premier Football, and more on top of Load 300.",
    channels: [...base200, ...load300Extra, ...load450Extra],
  },
  {
    id: "500", code: "REG500", name: "Load 500", amount: 500,
    validity_days: 30,
    description: "Adds HD versions of HBO, Cinemax, Sony, AXN, Discovery, Nat Geo Wild, Fox Sports and more.",
    channels: [...base200, ...load300Extra, ...load450Extra, ...load500Extra],
  },
  {
    id: "600", code: "REG600", name: "Load 600", amount: 600,
    validity_days: 30,
    description: "Adds TAP Movies HD, TAP Action Flix, History HD, Premier Sports 1 & 2, Asianovela, and more.",
    channels: [...base200, ...load300Extra, ...load450Extra, ...load500Extra, ...load600Extra],
  },
  {
    id: "800", code: "REG800", name: "Load 800", amount: 800,
    validity_days: 30,
    description: "Adds CNN International, BBC News, HD kids channels, NBA TV HD, Golf Channel, and more.",
    channels: [...base200, ...load300Extra, ...load450Extra, ...load500Extra, ...load600Extra, ...load800Extra],
  },
  {
    id: "1000", code: "REG1000", name: "Load 1000", amount: 1000,
    validity_days: 30,
    description: "Maximum access. Adds BeIN Sports, NBA Premium HD, Fight Sports HD, FOX Movies, Disney Channel HD, and all top HD channels.",
    channels: [...base200, ...load300Extra, ...load450Extra, ...load500Extra, ...load600Extra, ...load800Extra, ...load1000Extra],
  },
];

// ─────────────────────────────────────────────────────────────
// CATEGORY CONFIG
// ─────────────────────────────────────────────────────────────
const categoryConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  Entertainment: { icon: Tv2,          color: "text-purple-600", bg: "bg-purple-50 border-purple-100" },
  News:          { icon: Newspaper,    color: "text-blue-600",   bg: "bg-blue-50 border-blue-100"     },
  Movies:        { icon: Film,         color: "text-red-600",    bg: "bg-red-50 border-red-100"       },
  Sports:        { icon: Trophy,       color: "text-orange-600", bg: "bg-orange-50 border-orange-100" },
  Kids:          { icon: Baby,         color: "text-pink-600",   bg: "bg-pink-50 border-pink-100"     },
  Educational:   { icon: BookOpen,     color: "text-green-600",  bg: "bg-green-50 border-green-100"   },
  Religious:     { icon: Church,       color: "text-indigo-600", bg: "bg-indigo-50 border-indigo-100" },
  Shopping:      { icon: ShoppingBag,  color: "text-amber-600",  bg: "bg-amber-50 border-amber-100"   },
  Radio:         { icon: RadioIcon,    color: "text-teal-600",   bg: "bg-teal-50 border-teal-100"     },
  Others:        { icon: LayoutGrid,   color: "text-gray-600",   bg: "bg-gray-50 border-gray-100"     },
};

const CATEGORY_ORDER = ["Entertainment","News","Movies","Sports","Kids","Educational","Religious","Shopping","Radio","Others"];

function groupByCategory(channels: Channel[]) {
  const grouped: Record<string, Channel[]> = {};
  channels.forEach((ch) => {
    if (!grouped[ch.category]) grouped[ch.category] = [];
    grouped[ch.category].push(ch);
  });
  return grouped;
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export function Plans() {
  const { planPopularity } = useAppStore();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [channelSearch, setChannelSearch] = useState("");

  const maxPop = Math.max(...Object.values(planPopularity), 1);

  // Top plan by popularity count
  const topPlanId = Object.entries(planPopularity).sort((a, b) => b[1] - a[1])[0]?.[0] || "300";
  const topPlan = officialPlans.find((p) => p.id === topPlanId);

  // Avg plan price
  const avgPrice = Math.round(
    officialPlans.reduce((sum, p) => sum + p.amount, 0) / officialPlans.length
  );

  // Max channels (Load 1000)
  const maxChannelPlan = officialPlans.reduce((prev, curr) =>
    curr.channels.length > prev.channels.length ? curr : prev
  );

  const openPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setActiveCategory("All");
    setChannelSearch("");
  };

  // Channels inside the modal after filtering
  const grouped = selectedPlan?.channels
    ? groupByCategory(selectedPlan.channels)
    : {};

  const availableCategories = CATEGORY_ORDER.filter((c) => grouped[c]?.length);

  const visibleChannels = (() => {
    if (!selectedPlan?.channels) return [];
    let channels = selectedPlan.channels;
    if (activeCategory !== "All") channels = channels.filter((ch) => ch.category === activeCategory);
    if (channelSearch.trim()) channels = channels.filter((ch) => ch.name.toLowerCase().includes(channelSearch.toLowerCase()));
    return channels;
  })();

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-bold text-gray-800">Cignal TV Prepaid Plans</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Official active load plans — click any plan to view its full channel lineup
          </p>
        </div>
        {/* Popularity info badge */}
        <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <Info size={12} className="text-amber-500 flex-shrink-0" />
          <p className="text-xs text-amber-700 leading-snug">
            <span className="font-semibold">Popularity</span> = loads from this month's transactions.
            <span className="text-amber-600"> Resets monthly — archived in Reports page.</span>
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* 1 — Active Plans */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
            <Layers size={17} className="text-[#cc0000]" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Active Plans</p>
            <p className="text-2xl font-bold text-gray-900 leading-tight">{officialPlans.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">Load 200 – 1000</p>
          </div>
        </div>

        {/* 2 — Top Plan This Cycle */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
            <TrendingUp size={17} className="text-amber-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Top Plan This Cycle</p>
            <p className="text-2xl font-bold text-amber-500 leading-tight">{topPlan?.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{planPopularity[topPlanId]} loads recorded</p>
          </div>
        </div>

        {/* 3 — Avg. Plan Price */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
            <CircleDollarSign size={17} className="text-blue-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Avg. Plan Price</p>
            <p className="text-2xl font-bold text-blue-600 leading-tight">₱{avgPrice}</p>
            <p className="text-xs text-gray-400 mt-0.5">Across all 7 active plans</p>
          </div>
        </div>

        {/* 4 — Max Channels Available */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
            <Star size={17} className="text-green-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Max Channels</p>
            <p className="text-2xl font-bold text-green-600 leading-tight">{maxChannelPlan.channels.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">{maxChannelPlan.name} — premium plan</p>
          </div>
        </div>
      </div>

      {/* Plans grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {officialPlans.map((plan) => {
          const pop = planPopularity[plan.id] ?? 0;
          const isTopPop = pop === maxPop;
          const totalCh = plan.channels?.length ?? null;

          return (
            <button
              key={plan.id}
              onClick={() => openPlan(plan)}
              className={`text-left bg-white rounded-xl p-4 shadow-sm border transition-all hover:shadow-md hover:border-red-200 group relative ${
                selectedPlan?.id === plan.id ? "border-[#cc0000] ring-2 ring-red-100" : "border-gray-100"
              }`}
            >
              {/* Most Popular badge */}
              {isTopPop && (
                <span className="absolute -top-2 right-3 bg-amber-400 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                  🔥 Most Loaded
                </span>
              )}

              {/* Top row */}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs text-gray-400 font-mono">{plan.code}</p>
                  <p className="text-2xl font-bold text-gray-900 leading-tight">₱{plan.amount}</p>
                  <p className="text-xs font-semibold text-gray-600 mt-0.5">{plan.name}</p>
                </div>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                  selectedPlan?.id === plan.id ? "bg-[#cc0000]" : "bg-gray-100 group-hover:bg-red-50"
                }`}>
                  <Tv size={17} className={selectedPlan?.id === plan.id ? "text-white" : "text-gray-500 group-hover:text-[#cc0000]"} />
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-gray-500 leading-relaxed mb-2">{plan.description}</p>

              {/* Channel count */}
              {(() => {
                const totalCh = plan.channels.length;
                return (
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                      {totalCh} channels
                    </span>
                    <span className="text-gray-300 text-xs">·</span>
                    <span className="text-xs text-gray-400">{plan.validity_days} days</span>
                  </div>
                );
              })()}

              {/* Popularity bar */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-400" style={{ fontSize: "10px" }}>Popularity (this cycle)</span>
                  <span className="font-semibold text-gray-600" style={{ fontSize: "10px" }}>{pop} load{pop !== 1 ? "s" : ""}</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${isTopPop ? "bg-amber-400" : "bg-[#cc0000]"}`}
                    style={{ width: `${maxPop > 0 ? (pop / maxPop) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* View channels CTA */}
              <div className="mt-3 flex items-center gap-1 text-xs text-[#cc0000] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                View all {plan.channels.length} channels <ChevronRight size={12} />
              </div>
            </button>
          );
        })}
      </div>

      {/* ── CHANNEL DETAIL MODAL ── */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-10 overflow-y-auto">
          <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden mb-10">

            {/* Modal Header */}
            <div className="bg-[#cc0000] px-6 py-5 flex items-start justify-between">
              <div>
                <p className="text-red-200 text-xs font-mono">{selectedPlan.code} · {selectedPlan.validity_days} days</p>
                <p className="text-white text-2xl font-bold mt-0.5">
                  {selectedPlan.name} — ₱{selectedPlan.amount}
                </p>
                <p className="text-red-100 text-xs mt-1 leading-relaxed max-w-lg">{selectedPlan.description}</p>
              </div>
              <button
                onClick={() => setSelectedPlan(null)}
                className="text-red-200 hover:text-white transition-colors p-1 flex-shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {/* Category stats strip */}
            <div className="px-5 py-3 border-b border-gray-100 flex flex-wrap gap-2">
              {CATEGORY_ORDER.filter((c) => grouped[c]?.length).map((cat) => {
                const cfg = categoryConfig[cat];
                const Icon = cfg.icon;
                return (
                  <span key={cat} className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                    <Icon size={10} />
                    {cat} ({grouped[cat].length})
                  </span>
                );
              })}
            </div>

            {/* Search + Category Tabs */}
            <div className="px-5 py-3 border-b border-gray-100 flex flex-col gap-3">
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
                <Search size={13} className="text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search within ${selectedPlan.channels.length} channels...`}
                  value={channelSearch}
                  onChange={(e) => setChannelSearch(e.target.value)}
                  className="bg-transparent text-xs text-gray-700 placeholder-gray-400 outline-none w-full"
                />
                {channelSearch && (
                  <button onClick={() => setChannelSearch("")} className="text-gray-400 hover:text-gray-600">
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="flex gap-1.5 flex-wrap">
                <button
                  onClick={() => setActiveCategory("All")}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    activeCategory === "All" ? "bg-[#cc0000] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  All ({selectedPlan.channels.length})
                </button>
                {availableCategories.map((cat) => {
                  const cfg = categoryConfig[cat];
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        activeCategory === cat
                          ? `bg-[#cc0000] text-white`
                          : `bg-gray-100 text-gray-600 hover:bg-gray-200`
                      }`}
                    >
                      <Icon size={11} />
                      {cat} ({grouped[cat].length})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Channel list */}
            <div className="p-5 max-h-[420px] overflow-y-auto">
              {channelSearch && visibleChannels.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-8">No channels match "{channelSearch}"</p>
              ) : activeCategory === "All" ? (
                /* Grouped view when showing All */
                <div className="space-y-4">
                  {availableCategories.map((cat) => {
                    const catChannels = grouped[cat].filter(
                      (ch) => !channelSearch || ch.name.toLowerCase().includes(channelSearch.toLowerCase())
                    );
                    if (catChannels.length === 0) return null;
                    const cfg = categoryConfig[cat];
                    const Icon = cfg.icon;
                    return (
                      <div key={cat}>
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg mb-2 border ${cfg.bg}`}>
                          <Icon size={13} className={cfg.color} />
                          <span className={`text-xs font-bold ${cfg.color}`}>{cat}</span>
                          <span className={`text-xs ml-auto ${cfg.color} opacity-70`}>{catChannels.length} ch.</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {catChannels.map((ch, i) => (
                            <div
                              key={`${ch.name}-${i}`}
                              className="bg-gray-50 border border-gray-100 rounded-lg px-2.5 py-2 text-xs text-gray-700 font-medium hover:bg-gray-100 transition-colors"
                            >
                              {ch.name}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Flat view for a single category */
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {visibleChannels.map((ch, i) => (
                    <div
                      key={`${ch.name}-${i}`}
                      className="bg-gray-50 border border-gray-100 rounded-lg px-2.5 py-2 text-xs text-gray-700 font-medium hover:bg-gray-100 transition-colors"
                    >
                      {ch.name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal footer */}
            <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
              <p className="text-xs text-gray-500">
                Showing <span className="font-semibold text-gray-700">{visibleChannels.length}</span> of{" "}
                <span className="font-semibold text-gray-700">{selectedPlan.channels.length}</span> channels
              </p>
              <button
                onClick={() => setSelectedPlan(null)}
                className="text-xs bg-[#cc0000] hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}