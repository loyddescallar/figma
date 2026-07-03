import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Satellite, X, CheckCircle2, Clock, AlertTriangle, Filter,
  MapPin, ChevronDown, Eye, ReceiptText, Tv, RefreshCw,
  Search, User, Calendar,
} from "lucide-react";
import { useAppStore, type LoadRequestStatus, type CoverageLocation, PROTO_DATE, protoNowStr } from "../data/store";

const LOCATIONS: CoverageLocation[] = ["Balayan", "Calaca", "Lian", "Calatagan", "Nasugbu", "Lemery"];

const STATUS_CONFIG: Record<LoadRequestStatus, { color: string; bg: string; icon: typeof Clock }> = {
  "Received":     { color: "text-blue-700",   bg: "bg-blue-50 border-blue-200",   icon: Clock         },
  "Under Review": { color: "text-amber-700",  bg: "bg-amber-50 border-amber-200", icon: RefreshCw     },
  "Attending":    { color: "text-purple-700", bg: "bg-purple-50 border-purple-200", icon: RefreshCw   },
  "Completed":    { color: "text-green-700",  bg: "bg-green-50 border-green-200", icon: CheckCircle2  },
  "Rejected":     { color: "text-red-700",    bg: "bg-red-50 border-red-200",     icon: AlertTriangle },
};

const NEXT_STATUS: Partial<Record<LoadRequestStatus, LoadRequestStatus>> = {
  "Received":     "Under Review",
  "Under Review": "Attending",
  "Attending":    "Completed",
};

const NOTIF_MSGS: Record<LoadRequestStatus, (plan: string) => string> = {
  "Received":     (p) => `Your ${p} request has been received. We are now reviewing your payment.`,
  "Under Review": (p) => `Your ${p} request is now Under Review. Our team is verifying your payment.`,
  "Attending":    (p) => `Your ${p} request is being Attended to. Your account will be updated shortly.`,
  "Completed":    (p) => `✅ Your ${p} request has been Completed! Your Cignal account is now active.`,
  "Rejected":     (p) => `❌ Your ${p} request was Rejected. Please contact our office for assistance.`,
};

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function AdminLoadRequests() {
  const { loadRequests, updateLoadRequestStatus, addNotification, addTransaction } = useAppStore();

  const [search,       setSearch]       = useState("");
  const [locFilter,    setLocFilter]    = useState<CoverageLocation | "All">("All");
  const [statusFilter, setStatusFilter] = useState<LoadRequestStatus | "All">("All");
  const [viewPhoto,    setViewPhoto]    = useState<{ src: string; label: string } | null>(null);
  const [openStatusId, setOpenStatusId] = useState<number | null>(null);

  const filtered = loadRequests.filter((r) => {
    const matchSearch = !search.trim() ||
      r.account_name.toLowerCase().includes(search.toLowerCase()) ||
      r.account_number.includes(search) ||
      r.reference_no.toLowerCase().includes(search.toLowerCase());
    const matchLoc    = locFilter    === "All" || r.location  === locFilter;
    const matchStatus = statusFilter === "All" || r.status    === statusFilter;
    return matchSearch && matchLoc && matchStatus;
  });

  const newCount = loadRequests.filter((r) => r.status === "Received").length;

  const handleStatusChange = (id: number, newStatus: LoadRequestStatus, accountNumber: string, planName: string) => {
    updateLoadRequestStatus(id, newStatus);
    addNotification({
      account_number: accountNumber,
      message:        NOTIF_MSGS[newStatus](planName),
      type:           newStatus === "Completed" ? "success" : newStatus === "Rejected" ? "error" : "info",
      read:           false,
      created_at:     new Date().toISOString().replace("T", " ").slice(0, 19),
      load_request_id: id,
    });

    // ── When Completed, create a real transaction record ─────────────────
    if (newStatus === "Completed") {
      const req = loadRequests.find((r) => r.id === id);
      if (req) {
        // Use PROTO_DATE so the transaction counts in March 2026 KPIs
        const expiry = new Date(PROTO_DATE); expiry.setDate(expiry.getDate() + 30);
        addTransaction({
          reference_no:     req.reference_no,
          account_number:   req.account_number,
          account_name:     req.account_name,
          plan_id:          req.plan_name.replace("Load ", "").trim(),
          plan_name:        req.plan_name,
          amount:           req.amount,
          payment_method:   req.payment_method,
          processed_by:     "Remote Load (Admin Approved)",
          transaction_date: protoNowStr(),
          validity_days:    30,
          expiry_date:      expiry.toISOString().split("T")[0],
          status:           "completed",
          location:         req.location,
        });
      }
    }

    setOpenStatusId(null);
  };

  return (
    <div className="space-y-5">
      {/* ── HEADER ────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#cc0000] rounded-xl flex items-center justify-center">
            <Satellite size={20} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-gray-900">Load Requests</h1>
              {newCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="bg-[#cc0000] text-white text-xs font-bold px-2 py-0.5 rounded-full"
                >
                  {newCount} new
                </motion.span>
              )}
            </div>
            <p className="text-sm text-slate-500">Remote prepaid reload requests from subscribers</p>
          </div>
        </div>
      </div>

      {/* ── STAT CARDS ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {(["Received", "Under Review", "Attending", "Completed", "Rejected"] as LoadRequestStatus[]).map((s) => {
          const count = loadRequests.filter((r) => r.status === s).length;
          const cfg = STATUS_CONFIG[s];
          const Icon = cfg.icon;
          return (
            <motion.div
              key={s}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              onClick={() => setStatusFilter(statusFilter === s ? "All" : s)}
              className={`border rounded-xl p-3 cursor-pointer transition ${cfg.bg} ${statusFilter === s ? "ring-2 ring-[#cc0000]" : ""}`}
            >
              <Icon size={15} className={cfg.color} />
              <p className={`text-xl font-bold mt-1 ${cfg.color}`}>{count}</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">{s}</p>
            </motion.div>
          );
        })}
      </div>

      {/* ── FILTERS ──────────────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, account, ref no..."
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-[#cc0000]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={14} className="text-gray-400" />
          <select
            value={locFilter}
            onChange={(e) => setLocFilter(e.target.value as typeof locFilter)}
            className="border border-gray-200 rounded-lg text-sm px-2 py-2 outline-none focus:border-[#cc0000]"
          >
            <option value="All">All Locations</option>
            {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        <div className="text-xs text-gray-400">{filtered.length} record{filtered.length !== 1 ? "s" : ""}</div>
      </div>

      {/* ── TABLE ────────────────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">No load requests found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["Subscriber", "Plan", "Payment", "Reference No.", "Location", "Submitted", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((req, i) => {
                  const cfg    = STATUS_CONFIG[req.status];
                  const SIcon  = cfg.icon;
                  const nextS  = NEXT_STATUS[req.status];
                  const canAdvance = !!nextS;
                  const isOpen = openStatusId === req.id;

                  return (
                    <motion.tr
                      key={req.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-gray-50 hover:bg-gray-50 transition"
                    >
                      {/* Subscriber */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <User size={14} className="text-[#cc0000]" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800 text-xs whitespace-nowrap">{req.account_name}</p>
                            <p className="text-[10px] text-gray-400">{req.account_number}</p>
                          </div>
                        </div>
                      </td>

                      {/* Plan */}
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-bold text-gray-800 text-xs">{req.plan_name}</p>
                          <p className="text-[10px] text-[#cc0000] font-semibold">₱{req.amount.toLocaleString()}</p>
                        </div>
                      </td>

                      {/* Payment Method */}
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          req.payment_method === "GCash" ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"
                        }`}>
                          {req.payment_method}
                        </span>
                      </td>

                      {/* Reference */}
                      <td className="px-4 py-3">
                        <p className="text-xs font-mono text-gray-700">{req.reference_no}</p>
                      </td>

                      {/* Location */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <MapPin size={11} className="text-gray-400" /> {req.location}
                        </div>
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                          <Calendar size={11} className="text-gray-400" /> {fmtDate(req.created_at)}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[10px] font-semibold ${cfg.bg} ${cfg.color}`}>
                          <SIcon size={10} /> {req.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {/* Photos */}
                          {req.receipt_photo && (
                            <button
                              onClick={() => setViewPhoto({ src: req.receipt_photo!, label: "Receipt" })}
                              title="View Receipt"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-[#cc0000] hover:bg-red-50 transition"
                            >
                              <ReceiptText size={14} />
                            </button>
                          )}
                          {req.screen_photo && (
                            <button
                              onClick={() => setViewPhoto({ src: req.screen_photo!, label: "TV Screen" })}
                              title="View Screen Photo"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition"
                            >
                              <Tv size={14} />
                            </button>
                          )}
                          {!req.receipt_photo && !req.screen_photo && (
                            <button title="No photos" className="p-1.5 rounded-lg text-gray-200 cursor-default">
                              <Eye size={14} />
                            </button>
                          )}

                          {/* Status change dropdown */}
                          {req.status !== "Completed" && req.status !== "Rejected" && (
                            <div className="relative">
                              <button
                                onClick={() => setOpenStatusId(isOpen ? null : req.id)}
                                className="flex items-center gap-1 text-xs font-semibold bg-gray-100 hover:bg-[#cc0000] hover:text-white text-gray-600 px-2.5 py-1.5 rounded-lg transition"
                              >
                                Update <ChevronDown size={11} />
                              </button>
                              <AnimatePresence>
                                {isOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, y: -4, scale: 0.97 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                                    className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-20 py-1 min-w-36 overflow-hidden"
                                  >
                                    {canAdvance && nextS && (
                                      <button
                                        onClick={() => handleStatusChange(req.id, nextS, req.account_number, req.plan_name)}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-gray-50 transition font-semibold text-gray-700"
                                      >
                                        <CheckCircle2 size={12} className="text-green-500" />
                                        Mark as {nextS}
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleStatusChange(req.id, "Completed", req.account_number, req.plan_name)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-gray-50 transition font-semibold text-green-700"
                                    >
                                      <CheckCircle2 size={12} className="text-green-500" />
                                      Mark as Completed
                                    </button>
                                    <button
                                      onClick={() => handleStatusChange(req.id, "Rejected", req.account_number, req.plan_name)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-red-50 transition font-semibold text-red-600"
                                    >
                                      <AlertTriangle size={12} className="text-red-500" />
                                      Reject Request
                                    </button>
                                    <button
                                      onClick={() => setOpenStatusId(null)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-gray-50 transition text-gray-400"
                                    >
                                      Cancel
                                    </button>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── PHOTO MODAL ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {viewPhoto && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setViewPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-lg w-full"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <p className="font-bold text-gray-800">{viewPhoto.label} Photo</p>
                <button onClick={() => setViewPhoto(null)} className="text-gray-400 hover:text-gray-700">
                  <X size={18} />
                </button>
              </div>
              <div className="p-4">
                <img src={viewPhoto.src} alt={viewPhoto.label} className="w-full max-h-96 object-contain rounded-xl border border-gray-100" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}