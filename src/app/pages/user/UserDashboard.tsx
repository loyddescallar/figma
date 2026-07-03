// Faithful port of Cignal_Frontend/src/pages/UserDashboard.jsx
import { useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { prepaidPlans, type PrepaidPlan } from "../../data/prepaidPlans";
import { useAppStore } from "../../data/store";
import {
  CreditCard, Tv, Wifi, Star, Film, Cpu, Phone,
  Banknote, Globe, Sparkles, MapPin, X, Satellite,
  Bell, CheckCircle2, AlertCircle, Info,
  Zap, Clock, AlertTriangle, ChevronRight,
} from "lucide-react";

const LOAD_PLANS = [
  { amount: "200",  label: "Load 200",  details: "Balanced value and duration.",              icon: CreditCard },
  { amount: "300",  label: "Load 300",  details: "Great for regular monthly viewing.",        icon: Star },
  { amount: "450",  label: "Load 450",  details: "Great for regular monthly viewing.",        icon: Star },
  { amount: "500",  label: "Load 500",  details: "Extended access with premium channels.",    icon: Tv },
  { amount: "600",  label: "Load 600",  details: "Extra-long viewing for the family.",        icon: Film },
  { amount: "800",  label: "Load 800",  details: "Entry prepaid load for light viewing.",     icon: CreditCard },
  { amount: "1000", label: "Load 1000", details: "Maximum validity + full experience.",       icon: Wifi },
];

const ABOUT_TILES = [
  { title: "Coverage",      text: "Nationwide service reaching all Filipino homes.",               icon: MapPin },
  { title: "Entertainment", text: "A wide variety of channels for all ages.",                      icon: Film },
  { title: "Technology",    text: "Digital-quality signal built for modern viewing.",              icon: Cpu },
  { title: "Support",       text: "Responsive customer care assistance nationwide.",               icon: Phone },
];

const CHANNEL_CATEGORIES = [
  "All", "Entertainment", "Movies", "News", "Sports",
  "Kids", "Educational", "Religious", "Shopping", "Radio", "Others",
];

const PROTO_TODAY = new Date("2026-03-22");

export function UserDashboard() {
  const navigate = useNavigate();
  const { notifications, markNotificationsRead, transactions } = useAppStore();
  const [selectedPlan,    setSelectedPlan]    = useState<PrepaidPlan | null>(null);
  const [activeCategory,  setActiveCategory]  = useState("All");
  const [notifOpen,       setNotifOpen]       = useState(false);

  const accountNumber = localStorage.getItem("userAccountNumber") || "88773322";
  const accountName   = localStorage.getItem("userAccountName")   || "";
  const myNotifs      = notifications.filter((n) => n.account_number === accountNumber);
  const unreadCount   = myNotifs.filter((n) => !n.read).length;

  // ── Live subscription status ──────────────────────────────────────────────
  const myTxs = [...transactions]
    .filter((t) => t.account_number === accountNumber && t.status === "completed")
    .sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime());
  const latestTx = myTxs[0] ?? null;
  const daysLeft = latestTx
    ? Math.ceil((new Date(latestTx.expiry_date).getTime() - PROTO_TODAY.getTime()) / 86_400_000)
    : -1;
  const subStatus =
    !latestTx       ? "none"     :
    daysLeft <= 0   ? "expired"  :
    daysLeft <= 7   ? "expiring" : "active";

  const filteredChannels =
    selectedPlan && activeCategory !== "All"
      ? selectedPlan.channels.filter((ch) => ch.category === activeCategory)
      : selectedPlan?.channels || [];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">

        {/* HEADER */}
        <section>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-4xl font-bold text-[#cc0000]">
                Welcome to Descallar Satellite Services
              </h1>
              <p className="text-slate-600 max-w-xl mt-2">
                Manage your account, view load plans, and access Cignal Customer Care features
                designed for your convenience — all in one place.
              </p>
            </div>
            {/* Notification bell */}
            <div className="relative">
              <button
                onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) markNotificationsRead(accountNumber); }}
                className="relative flex items-center gap-2 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-[#cc0000] px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:text-[#cc0000] transition"
              >
                <div className="relative">
                  <Bell size={16} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#cc0000] text-white rounded-full text-[8px] font-black flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </div>
                Notifications {unreadCount > 0 && `(${unreadCount})`}
              </button>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <p className="font-bold text-gray-800 text-sm">Notifications</p>
                    <button onClick={() => setNotifOpen(false)} className="text-gray-400 hover:text-gray-600">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {myNotifs.length === 0 ? (
                      <p className="text-center text-gray-400 text-xs py-8">No notifications yet.</p>
                    ) : myNotifs.map((n) => {
                      const Icon  = n.type === "success" ? CheckCircle2 : n.type === "error" ? AlertCircle : Info;
                      const color = n.type === "success" ? "text-green-500" : n.type === "error" ? "text-red-500" : "text-blue-500";
                      return (
                        <div key={n.id} className={`flex gap-3 px-4 py-3 border-b border-gray-50 ${!n.read ? "bg-red-50" : ""}`}>
                          <Icon size={15} className={`${color} flex-shrink-0 mt-0.5`} />
                          <div>
                            <p className="text-xs text-gray-800 leading-snug">{n.message}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">{n.created_at}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* SUBSCRIPTION STATUS BANNER */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className={`w-full rounded-2xl border p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${
            subStatus === "active"   ? "bg-green-50 border-green-200"  :
            subStatus === "expiring" ? "bg-amber-50 border-amber-200"  :
            subStatus === "expired"  ? "bg-red-50 border-red-200"      :
                                       "bg-gray-50 border-gray-200"
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
              subStatus === "active"   ? "bg-green-100"  :
              subStatus === "expiring" ? "bg-amber-100"  :
              subStatus === "expired"  ? "bg-red-100"    : "bg-gray-100"
            }`}>
              {subStatus === "active"   && <CheckCircle2 size={22} className="text-green-600" />}
              {subStatus === "expiring" && <Clock        size={22} className="text-amber-600" />}
              {subStatus === "expired"  && <AlertTriangle size={22} className="text-red-600" />}
              {subStatus === "none"     && <Tv           size={22} className="text-gray-400" />}
            </div>
            <div>
              {latestTx ? (
                <>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      subStatus === "active"   ? "bg-green-200 text-green-800"  :
                      subStatus === "expiring" ? "bg-amber-200 text-amber-800"  :
                                                 "bg-red-200 text-red-800"
                    }`}>
                      {subStatus === "active" ? "ACTIVE" : subStatus === "expiring" ? "EXPIRING SOON" : "EXPIRED"}
                    </span>
                    <span className="text-sm font-bold text-gray-800">{latestTx.plan_name}</span>
                    <span className="text-sm font-semibold text-[#cc0000]">₱{latestTx.amount.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {daysLeft > 0
                      ? `Expires ${latestTx.expiry_date} — ${daysLeft} day${daysLeft !== 1 ? "s" : ""} remaining`
                      : `Subscription expired on ${latestTx.expiry_date}`}
                    {accountName && ` · ${accountName}`}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-bold text-gray-700">No active subscription</p>
                  <p className="text-xs text-gray-500 mt-0.5">Load your account to start watching Cignal TV.</p>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {(subStatus === "expiring" || subStatus === "expired" || subStatus === "none") && (
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => navigate("/user/load-request")}
                className="flex items-center gap-1.5 bg-[#cc0000] hover:bg-red-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition shadow-sm"
              >
                <Zap size={14} /> Reload Now
              </motion.button>
            )}
            {subStatus === "active" && (
              <button
                onClick={() => navigate("/user/load-request")}
                className="flex items-center gap-1 text-xs text-[#cc0000] hover:underline font-semibold"
              >
                Load Again <ChevronRight size={12} />
              </button>
            )}
          </div>
        </motion.div>

        {/* DIVIDER */}
        <div className="w-full h-[2px] bg-[#cc0000] opacity-60" />

        {/* CIGNAL TV BANNER */}
        <section>
          <h2 className="text-2xl font-bold text-[#cc0000] mb-4">Cignal Prepaid Ultimate HD</h2>
          <div className="w-full rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br from-[#cc0000] to-[#880000] flex items-center justify-center py-20">
            <div className="text-center text-white px-6">
              <Tv size={64} className="mx-auto mb-4 opacity-80" />
              <p className="text-2xl font-bold">Cignal HD — Crystal Clear Signal</p>
              <p className="text-red-200 mt-2 text-sm">Enjoy the Philippines' best satellite TV experience</p>
            </div>
          </div>
        </section>

        {/* DIVIDER */}
        <div className="w-full h-[2px] bg-[#cc0000] opacity-60" />

        {/* LOAD PLANS */}
        <section>
          <h2 className="text-sm font-semibold tracking-[0.25em] text-[#cc0000] uppercase">
            Our Best Value Prepaid Load
          </h2>
          <p className="text-slate-600 mt-1 max-w-2xl">
            Click a load to see the channels included.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {LOAD_PLANS.map((plan) => {
              const Icon = plan.icon;
              const planData = prepaidPlans[plan.amount];
              return (
                <div
                  key={plan.amount}
                  onClick={() => {
                    if (planData?.channels?.length) {
                      setSelectedPlan(planData);
                      setActiveCategory("All");
                    }
                  }}
                  className="cursor-pointer"
                >
                  <div className="rounded-2xl bg-gradient-to-br from-orange-500 via-rose-400 to-pink-500 p-[1px] shadow hover:shadow-lg hover:-translate-y-1 transition">
                    <div className="rounded-[1.1rem] bg-white px-4 py-4 relative h-full flex flex-col justify-between">
                      <Icon className="absolute right-3 top-3 h-6 w-6 text-[#cc0000]" />
                      <div>
                        <p className="text-[10px] font-semibold text-[#cc0000] uppercase">{plan.label}</p>
                        <p className="text-2xl font-bold">₱{plan.amount}</p>
                      </div>
                      <p className="text-xs text-slate-600 mt-3">{plan.details}</p>
                      {planData?.channels?.length > 0 && (
                        <p className="mt-2 text-[11px] font-semibold text-[#cc0000]">
                          View channels included →
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* DIVIDER */}
        <div className="w-full h-[2px] bg-[#cc0000] opacity-60" />

        {/* ABOUT US */}
        <section className="w-full mt-10 space-y-10">
          <h2 className="text-center text-3xl font-bold text-[#cc0000] mb-4">ABOUT US</h2>

          <div className="relative w-full max-w-5xl mx-auto rounded-xl overflow-hidden shadow-xl">
            <div className="bg-gradient-to-br from-[#cc0000] to-[#660000] py-24 flex items-center justify-center">
              <div className="text-center text-white px-8">
                <p className="text-3xl font-extrabold">Cignal TV</p>
                <p className="text-red-200 mt-2">Philippines' Premier DTH Satellite Provider</p>
              </div>
            </div>
            <div className="w-full bg-[#cc0000] py-3">
              <h3 className="text-center text-white font-bold text-lg">ABOUT US</h3>
            </div>
          </div>

          <div className="mt-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[auto,1fr] gap-10 items-center">
            <div className="flex justify-center lg:justify-end">
              <div className="w-40 h-40 bg-[#cc0000] rounded-full flex items-center justify-center shadow-xl">
                <Satellite size={64} className="text-white" />
              </div>
            </div>
            <p className="text-slate-700 text-base sm:text-lg leading-relaxed">
              Launched in 2009, Cignal is the Philippines' premier DTH satellite provider using
              Broadcast Satellite Technology. We broadcast premium TV content nationwide.
            </p>
          </div>
        </section>

        {/* DIVIDER */}
        <div className="w-full h-[2px] bg-[#cc0000] opacity-60" />

        {/* RED BANNER */}
        <section className="relative w-full rounded-2xl overflow-hidden shadow-lg">
          <div className="bg-gradient-to-br from-[#cc0000] to-[#440000] py-20 px-8">
            <div className="relative z-10 text-center text-white space-y-6">
              <h2 className="text-lg sm:text-2xl font-semibold leading-relaxed max-w-4xl mx-auto">
                Cignal transmits 104 SD and 30 HD channels, including free-to-air and a
                varied mix of 17 audio channels. We also offer on-demand viewing via
                Pay-Per-View subscription offers, as well as online streaming via our
                Cignal Play website and app.
                <br /><br />
                <span className="text-xl font-bold">
                  In 2018, Cignal TV gained over 2,000,000 subscribers, making it the most
                  subscribed Pay-TV provider in the Philippines!
                </span>
              </h2>
            </div>
          </div>
        </section>

        {/* CIGNAL LOGO + PARAGRAPH */}
        <section className="mt-12 flex flex-col lg:flex-row items-start gap-8">
          <div className="w-32 h-32 bg-[#cc0000] rounded-full flex items-center justify-center shadow-xl flex-shrink-0">
            <Satellite size={48} className="text-white" />
          </div>
          <p className="text-slate-700 text-base sm:text-lg leading-relaxed max-w-3xl">
            Cignal, a game changer in the Philippine media industry, is owned and operated by Cignal TV Inc.,
            a subsidiary of MediaQuest Holdings. MediaQuest Holdings is the media arm of the PLDT Group of Companies.
          </p>
        </section>

        {/* DIVIDER */}
        <div className="w-full h-[2px] bg-[#cc0000] opacity-60" />

        {/* ABOUT TILES */}
        <section className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <div
                  key={tile.title}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:-translate-y-1 transition flex items-start gap-3"
                >
                  <Icon className="h-7 w-7 text-[#cc0000] flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#cc0000] tracking-wide">{tile.title}</p>
                    <p className="text-sm text-slate-700 mt-1">{tile.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* COMMITMENT BAND */}
        <section className="rounded-2xl bg-gradient-to-r from-[#cc0000] via-red-600 to-rose-500 text-white p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-semibold text-center sm:text-left">
            Our Commitment to Better TV
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              { icon: Banknote, label: "Affordable",  text: "Flexible prepaid options for every budget." },
              { icon: Globe,    label: "Accessible",  text: "Available nationwide with multiple ways to load." },
              { icon: Sparkles, label: "Quality",     text: "Crystal-clear signal and reliable performance." },
            ].map((item) => (
              <div key={item.label} className="bg-white/10 rounded-xl p-4 border border-white/20 flex gap-3">
                <item.icon className="h-8 w-8 flex-shrink-0" />
                <div>
                  <p className="text-xs uppercase font-semibold text-red-100">{item.label}</p>
                  <p className="text-sm mt-1">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="pb-10" />
      </main>

      {/* CHANNEL MODAL */}
      {selectedPlan && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[999]">
          <div className="bg-white w-[94%] max-w-3xl p-6 rounded-2xl shadow-2xl relative">
            <button
              onClick={() => setSelectedPlan(null)}
              className="absolute right-4 top-4 text-gray-500 hover:text-black p-1"
            >
              <X size={20} />
            </button>

            <h2 className="text-2xl font-bold text-[#cc0000] mb-2">
              {selectedPlan.name} — Included Channels
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              Filter by category or explore the full channel lineup.
              <span className="ml-2 text-[#cc0000] font-semibold">{selectedPlan.channels.length} channels total</span>
            </p>

            {/* Category filters */}
            <div className="flex flex-wrap gap-2 mb-4">
              {CHANNEL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                    activeCategory === cat
                      ? "bg-[#cc0000] text-white border-[#cc0000] shadow-sm"
                      : "bg-white text-[#cc0000] border-[#cc0000]/40 hover:bg-[#cc0000]/10"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Channel grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {filteredChannels.map((channel, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm p-3 hover:-translate-y-[3px] hover:shadow-lg transition"
                >
                  <p className="text-sm font-bold">{channel.name}</p>
                  <p className="text-[11px] text-gray-600">{channel.category}</p>
                </div>
              ))}
              {filteredChannels.length === 0 && (
                <div className="col-span-full text-center text-sm text-gray-500 py-6">
                  No channels found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}