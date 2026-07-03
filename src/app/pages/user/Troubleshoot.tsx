// Faithful port of Cignal_Frontend/src/pages/Troubleshoot.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { boxModels } from "../../data/troubleshootData";
import { Tv, Cpu, Monitor, Radio, X, AlertTriangle, Wifi, MonitorOff, Layers } from "lucide-react";

// Placeholder icons for each box model since we don't have actual images
const modelIcons = [Tv, Cpu, Monitor, Radio, Tv, Cpu, Monitor, Radio];

const WHAT_IT_HELPS = [
  {
    icon: Wifi,
    title: "No Signal / Weak Signal",
    desc: "Step-by-step fixes for complete signal loss or a 'No Signal' error on screen.",
    color: "bg-red-50 border-red-200 text-red-600",
  },
  {
    icon: Layers,
    title: "Missing or Frozen Channels",
    desc: "Resolve scrambled, frozen, or missing channels based on your box model.",
    color: "bg-amber-50 border-amber-200 text-amber-600",
  },
  {
    icon: MonitorOff,
    title: "Box Not Responding",
    desc: "Fix a box that won't turn on, is stuck on a loading screen, or keeps restarting.",
    color: "bg-blue-50 border-blue-200 text-blue-600",
  },
];

export function Troubleshoot() {
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    setTimeout(() => setLoaded(true), 50);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto p-6 space-y-6">

        {/* Page title */}
        <div>
          <h1 className="text-3xl font-bold text-[#cc0000]">Troubleshoot Your Box</h1>
          <p className="text-slate-500 text-sm mt-1">Select your Cignal box model to begin guided troubleshooting.</p>
        </div>

        {/* ── DISMISSIBLE REMINDER BANNER ── */}
        {!bannerDismissed && (
          <div className="relative rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 shadow-sm">
            <button
              onClick={() => setBannerDismissed(true)}
              className="absolute top-3 right-3 text-amber-400 hover:text-amber-600 transition"
              aria-label="Dismiss"
            >
              <X size={18} />
            </button>
            <div className="flex items-start gap-3 pr-6">
              <div className="w-9 h-9 rounded-full bg-amber-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                <AlertTriangle size={18} className="text-amber-700" />
              </div>
              <div>
                <p className="font-bold text-amber-800 text-sm mb-1">
                  Before you begin — try a hard reset first!
                </p>
                <p className="text-amber-700 text-sm leading-relaxed">
                  Unplug your Cignal box from the power outlet and wait at least <strong>30 seconds</strong> before
                  plugging it back in. This performs a full hard reset and automatically clears most signal loss,
                  frozen channel, and loading issues without any additional steps. It is the fastest and easiest
                  fix available. Only proceed to select your box model below if the problem still persists
                  after the box has fully restarted and the channels have loaded.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── WHAT THIS PAGE HELPS WITH ── */}
        <div className="grid sm:grid-cols-3 gap-3">
          {WHAT_IT_HELPS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className={`rounded-xl border p-4 flex items-start gap-3 ${item.color}`}>
                <Icon size={18} className="flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">{item.title}</p>
                  <p className="text-xs mt-0.5 opacity-80 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── BOX MODEL GRID ── */}
        <div>
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-4">Select Your Box Model</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {boxModels.map((model, index) => {
              const Icon = modelIcons[index % modelIcons.length];
              return (
                <div
                  key={model.id}
                  onClick={() => navigate(`/troubleshoot/${model.id}`)}
                  className={`relative cursor-pointer rounded-2xl p-6
                    backdrop-blur-md bg-white/70
                    border border-gray-200 shadow-[0_4px_15px_rgba(0,0,0,0.08)]
                    transition-all duration-500 ease-out transform
                    hover:scale-[1.05] hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)]
                    hover:border-red-400 hover:bg-white/90
                    ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  <span className="absolute inset-0 rounded-2xl opacity-0 bg-gradient-to-br from-red-200/40 to-white/10 group-hover:opacity-100 transition duration-500" />
                  <div className="w-full h-32 flex items-center justify-center mb-4 relative z-10">
                    <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center shadow-inner">
                      <Icon size={40} className="text-[#cc0000]" />
                    </div>
                  </div>
                  <p className="font-semibold text-slate-800 relative z-10 text-lg text-center">{model.name}</p>
                  <p className="text-xs text-slate-400 text-center mt-1 relative z-10">{model.type} Box</p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}