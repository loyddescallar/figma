import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft, Phone, MapPin, User, Hash, Tv,
  Ticket, Wrench, CreditCard, CheckCircle2,
  Clock, AlertTriangle, Info, ChevronRight, BrainCircuit,
  Calendar, Banknote, ShieldCheck, TrendingUp, Flag, Loader,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { useAppStore, getCustomerActivityStatus, type TicketStatus } from "../data/store";

// ─── Status label config for tickets ──────────────────────────
const ticketStatusConfig: Record<TicketStatus, { classes: string; icon: React.ElementType }> = {
  "Received":     { classes: "bg-red-100 text-red-700",    icon: Flag        },
  "Under Review": { classes: "bg-amber-100 text-amber-700", icon: Clock       },
  "Attending":    { classes: "bg-blue-100 text-blue-700",   icon: Loader      },
  "Completed":    { classes: "bg-green-100 text-green-700", icon: CheckCircle2 },
};

const categoryColor: Record<string, string> = {
  "Connection Issue":   "bg-orange-50 text-orange-600",
  "Technical Problem":  "bg-blue-50 text-blue-600",
  "Billing Concern":    "bg-purple-50 text-purple-600",
  "Technician Request": "bg-red-50 text-red-600",
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

// ─── Compute dynamic churn score ──────────────────────────────
function computeChurnScore(
  lastLoadDate: string | null,
  activeTickets: number,
  openTechRequests: number,
): { risk: number; reason: string } {
  let risk = 10;
  const reasons: string[] = [];

  const status = getCustomerActivityStatus(lastLoadDate);
  if (status === "Inactive") { risk += 40; reasons.push("subscription expired or inactive for 2+ months"); }
  else if (status === "At Risk") { risk += 25; reasons.push("subscription may lapse soon — 31-60 days without reload"); }

  if (activeTickets > 0) { risk += activeTickets * 12; reasons.push(`${activeTickets} active ticket${activeTickets > 1 ? "s" : ""} unresolved`); }
  if (openTechRequests > 0) { risk += openTechRequests * 10; reasons.push(`${openTechRequests} pending tech request${openTechRequests > 1 ? "s" : ""}`); }

  risk = Math.min(risk, 95);

  const reason = reasons.length
    ? reasons.join("; ") + "."
    : status === "Active"
    ? "Active subscription, no open issues — strong retention candidate."
    : "No significant churn signals detected.";

  return { risk, reason: reason.charAt(0).toUpperCase() + reason.slice(1) };
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export function CustomerProfile() {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { customers, transactions, tickets, techRequests } = useAppStore();
  const [activeTab, setActiveTab] = useState<"transactions" | "tickets" | "service">("transactions");

  const customer = customers.find((c) => c.id === Number(id));

  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <User size={32} className="mb-3 opacity-30" />
        <p className="text-sm font-medium">Customer not found.</p>
        <button onClick={() => navigate("/customers")} className="mt-3 text-xs text-[#cc0000] hover:underline">
          ← Back to Customers
        </button>
      </div>
    );
  }

  // ── Live data from store ──────────────────────────────────
  const custTransactions = [...transactions]
    .filter(t => t.account_number === customer.accountNumber)
    .sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime());

  const custTickets = [...tickets]
    .filter(t => t.accountNumber === customer.accountNumber)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const custTechRequests = [...techRequests]
    .filter(r => r.accountNumber === customer.accountNumber)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  // ── Derived stats ─────────────────────────────────────────
  const actStatus = getCustomerActivityStatus(customer.lastLoadDate);
  const latestTx  = custTransactions[0] ?? null;
  const TODAY     = new Date("2026-03-22");

  let subStatus = "No Record";
  let daysLeft  = 0;
  if (latestTx) {
    const exp = new Date(latestTx.expiry_date);
    daysLeft  = Math.ceil((exp.getTime() - TODAY.getTime()) / 86_400_000);
    subStatus = daysLeft < 0 ? "Expired" : daysLeft <= 7 ? "Expiring Soon" : "Active";
  }

  const totalSpent     = custTransactions.filter(t => t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const activeTickets  = custTickets.filter(t => t.status !== "Completed").length;
  const openTechReqs   = custTechRequests.filter(r => r.status !== "Completed" && r.status !== "Cancelled").length;
  const churn          = computeChurnScore(customer.lastLoadDate, activeTickets, openTechReqs);

  const riskColor    = churn.risk >= 70 ? "text-red-600 bg-red-50 border-red-200" :
                       churn.risk >= 40 ? "text-amber-600 bg-amber-50 border-amber-200" :
                                          "text-green-600 bg-green-50 border-green-200";
  const riskBarColor = churn.risk >= 70 ? "bg-red-500" : churn.risk >= 40 ? "bg-amber-400" : "bg-green-400";

  const spendData = [...custTransactions]
    .filter(t => t.status === "completed")
    .reverse()
    .map(t => ({ date: t.transaction_date.slice(5, 10), amount: t.amount }));

  const actStatusStyle = {
    "Active":   { badge: "bg-green-100 text-green-700 border-green-200",  dot: "bg-green-500" },
    "At Risk":  { badge: "bg-amber-100 text-amber-700 border-amber-200",  dot: "bg-amber-400" },
    "Inactive": { badge: "bg-gray-100 text-gray-600 border-gray-200",     dot: "bg-gray-400"  },
  }[actStatus];

  return (
    <div className="space-y-4">

      {/* Back */}
      <button onClick={() => navigate("/customers")} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#cc0000] transition-colors">
        <ArrowLeft size={13} /> Back to Customers
      </button>

      {/* ── HEADER CARD ── */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-[#cc0000] h-2" />
        <div className="p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="w-16 h-16 rounded-2xl bg-[#cc0000] flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {customer.accountName[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <h1 className="text-lg font-bold text-gray-900">{customer.accountName}</h1>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <div className="flex items-center gap-1">
                    <Hash size={11} className="text-gray-400" />
                    <span className="text-xs font-mono text-gray-600">{customer.accountNumber}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ShieldCheck size={11} className="text-[#cc0000]" />
                    <span className="text-xs text-gray-600">{customer.ccaNumber}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Phone size={11} className="text-gray-400" />
                    <span className="text-xs text-gray-600">{customer.phone}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin size={11} className="text-gray-400" />
                    <span className="text-xs text-gray-600">{customer.address}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold border ${actStatusStyle.badge}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${actStatusStyle.dot}`} />
                  {actStatus}
                </span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                  subStatus === "Active"        ? "bg-green-50 text-green-700 border-green-200"  :
                  subStatus === "Expiring Soon" ? "bg-amber-50 text-amber-700 border-amber-200"  :
                  subStatus === "Expired"       ? "bg-red-50 text-red-700 border-red-200"        :
                                                  "bg-gray-50 text-gray-500 border-gray-200"
                }`}>
                  {subStatus}{subStatus === "Active" && ` · ${daysLeft}d left`}
                  {subStatus === "Expiring Soon" && ` · ${daysLeft}d left`}
                </span>
                <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full font-medium">
                  {customer.location} · Since {formatDate(customer.created_at)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── STATS ROW ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-1"><CreditCard size={13} className="text-[#cc0000]" /><p className="text-xs text-gray-500">Total Load Spend</p></div>
          <p className="text-xl font-bold text-[#cc0000]">₱{totalSpent.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-0.5">{custTransactions.length} transaction{custTransactions.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-1"><Ticket size={13} className="text-purple-500" /><p className="text-xs text-gray-500">Total Tickets</p></div>
          <p className="text-xl font-bold text-gray-800">{custTickets.length}</p>
          <p className="text-xs text-gray-400 mt-0.5">{activeTickets} active</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-1"><Wrench size={13} className="text-blue-500" /><p className="text-xs text-gray-500">Service Jobs</p></div>
          <p className="text-xl font-bold text-gray-800">{custTechRequests.length}</p>
          <p className="text-xs text-gray-400 mt-0.5">{openTechReqs} pending</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-1"><BrainCircuit size={13} className="text-[#cc0000]" /><p className="text-xs text-gray-500">AI Churn Risk</p></div>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${riskBarColor}`} style={{ width: `${churn.risk}%` }} />
            </div>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${riskColor}`}>{churn.risk}%</span>
          </div>
          <p className="text-xs text-gray-400 mt-1 leading-snug">{churn.reason.split("—")[0].trim()}</p>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* LEFT — Tabs */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
            {([
              { key: "transactions", label: "Prepaid Transactions", icon: CreditCard, count: custTransactions.length },
              { key: "tickets",      label: "Tickets",              icon: Ticket,     count: custTickets.length      },
              { key: "service",      label: "Service History",      icon: Wrench,     count: custTechRequests.length },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === tab.key ? "bg-white text-[#cc0000] shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <tab.icon size={12} />
                {tab.label}
                <span className={`px-1.5 py-0.5 rounded-full font-bold ${activeTab === tab.key ? "bg-red-100 text-[#cc0000]" : "bg-gray-200 text-gray-500"}`} style={{ fontSize: "10px" }}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Transactions Tab */}
          {activeTab === "transactions" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-4 pt-4 pb-3 border-b border-gray-100">
                <h2 className="text-sm font-semibold text-gray-700">Prepaid Load History</h2>
                <p className="text-xs text-gray-400 mt-0.5">From prepaid_transactions table — live store data</p>
              </div>
              {custTransactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <CreditCard size={24} className="mb-2 opacity-30" />
                  <p className="text-xs">No transactions on record.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {custTransactions.map((tx) => (
                    <div key={tx.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full font-semibold">{tx.plan_name}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              tx.payment_method === "GCash" ? "bg-blue-50 text-blue-600" :
                              tx.payment_method === "Maya"  ? "bg-emerald-50 text-emerald-600" :
                                                              "bg-gray-100 text-gray-600"
                            }`}>{tx.payment_method}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              tx.status === "completed" ? "bg-green-50 text-green-600" :
                              tx.status === "pending"   ? "bg-amber-50 text-amber-600" :
                                                          "bg-red-50 text-red-600"
                            }`}>{tx.status}</span>
                          </div>
                          <p className="text-xs font-mono text-gray-400">{tx.reference_no}</p>
                          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                            <Calendar size={10} /> {formatDate(tx.transaction_date.split(" ")[0])} → Expires {formatDate(tx.expiry_date)}
                          </p>
                        </div>
                        <p className="text-base font-bold text-[#cc0000] flex-shrink-0">₱{tx.amount.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tickets Tab */}
          {activeTab === "tickets" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-4 pt-4 pb-3 border-b border-gray-100">
                <h2 className="text-sm font-semibold text-gray-700">Ticket History</h2>
                <p className="text-xs text-gray-400 mt-0.5">From tickets table — live store data</p>
              </div>
              {custTickets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <Ticket size={24} className="mb-2 opacity-30" />
                  <p className="text-xs">No tickets submitted yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {custTickets.map((t) => {
                    const cfg = ticketStatusConfig[t.status];
                    const StatusIcon = cfg.icon;
                    return (
                      <div key={t.id} className="px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => navigate("/tickets")}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-gray-800 leading-snug truncate">{t.subject}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className="font-mono text-gray-400" style={{ fontSize: "10px" }}>#{t.id}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColor[t.category] ?? "bg-gray-100 text-gray-600"}`}>
                                {t.category}
                              </span>
                              <span className="text-gray-400 flex items-center gap-0.5" style={{ fontSize: "10px" }}>
                                <Calendar size={9} /> {t.created_at.split(" ")[0]}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold ${cfg.classes}`}>
                              <StatusIcon size={10} />
                              {t.status}
                            </span>
                            <ChevronRight size={12} className="text-gray-300" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Service History Tab — live from techRequests store */}
          {activeTab === "service" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-4 pt-4 pb-3 border-b border-gray-100">
                <h2 className="text-sm font-semibold text-gray-700">Service & Technician Request History</h2>
                <p className="text-xs text-gray-400 mt-0.5">From technician_requests table — live store data</p>
              </div>
              {custTechRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <Wrench size={24} className="mb-2 opacity-30" />
                  <p className="text-xs">No service records on file.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {custTechRequests.map((r) => (
                    <div key={r.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Wrench size={12} className="text-blue-500 flex-shrink-0" />
                            <p className="text-xs font-semibold text-gray-800 truncate">{r.issueDescription}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                              r.status === "Completed"    ? "bg-green-100 text-green-700"  :
                              r.status === "Attending"    ? "bg-blue-100 text-blue-700"    :
                              r.status === "Under Review" ? "bg-amber-100 text-amber-700"  :
                              r.status === "Cancelled"    ? "bg-gray-100 text-gray-500"    :
                                                            "bg-red-100 text-red-700"
                            }`}>{r.status}</span>
                          </div>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="text-gray-400 flex items-center gap-0.5" style={{ fontSize: "10px" }}>
                              <Calendar size={9} /> {r.created_at.split(" ")[0]}
                            </span>
                            {r.scheduledDate && (
                              <span className="text-blue-500 font-semibold" style={{ fontSize: "10px" }}>
                                📅 Scheduled: {r.scheduledDate}
                              </span>
                            )}
                            {r.assignedTech && (
                              <span className="text-gray-400 flex items-center gap-0.5" style={{ fontSize: "10px" }}>
                                <User size={9} /> {r.assignedTech}
                              </span>
                            )}
                            <span className="text-gray-400" style={{ fontSize: "10px" }}>{r.barangay}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT — AI Insight + Spend Chart + Account Details */}
        <div className="space-y-3">
          {/* AI Insight */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-3">
              <BrainCircuit size={14} className="text-[#cc0000]" />
              <h2 className="text-sm font-semibold text-gray-700">AI Subscriber Insight</h2>
              <span className="ml-auto text-xs bg-[#cc0000] text-white px-2 py-0.5 rounded-full">Beta</span>
            </div>
            <div className={`rounded-xl p-3 border mb-3 ${riskColor}`}>
              <div className="flex items-start gap-2">
                {churn.risk >= 70 ? <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" /> :
                 churn.risk >= 40 ? <Clock size={14} className="flex-shrink-0 mt-0.5" /> :
                                    <CheckCircle2 size={14} className="flex-shrink-0 mt-0.5" />}
                <div>
                  <p className="text-xs font-bold mb-0.5">
                    Churn Risk: {churn.risk}% — {churn.risk >= 70 ? "HIGH" : churn.risk >= 40 ? "MEDIUM" : "LOW"}
                  </p>
                  <p className="text-xs leading-snug opacity-80">{churn.reason}</p>
                </div>
              </div>
              <div className="mt-2 h-2 bg-white/40 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${riskBarColor}`} style={{ width: `${churn.risk}%`, transition: "width 0.8s ease" }} />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                <Info size={11} className="text-[#cc0000]" /> Recommended Actions
              </p>
              {latestTx && (
                <div className="flex items-start gap-2 bg-blue-50 rounded-lg p-2">
                  <TrendingUp size={11} className="text-blue-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-700 leading-snug">
                    Current plan: <span className="font-bold">{latestTx.plan_name}</span>.{" "}
                    {daysLeft > 0 && daysLeft <= 10
                      ? "⚡ Suggest renewal before expiry."
                      : daysLeft > 10
                      ? "Consider upselling to a higher plan."
                      : "Subscriber needs a new load immediately."}
                  </p>
                </div>
              )}
              {activeTickets > 0 && (
                <div className="flex items-start gap-2 bg-red-50 rounded-lg p-2">
                  <AlertTriangle size={11} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-red-700 leading-snug">
                    {activeTickets} active ticket{activeTickets > 1 ? "s" : ""} — prioritize resolution to reduce churn risk.
                  </p>
                </div>
              )}
              {custTechRequests.some(r => r.status !== "Completed" && r.status !== "Cancelled") && (
                <div className="flex items-start gap-2 bg-amber-50 rounded-lg p-2">
                  <Wrench size={11} className="text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 leading-snug">
                    {custTechRequests.filter(r => r.status !== "Completed" && r.status !== "Cancelled").length} pending tech request(s) — confirm technician dispatch.
                  </p>
                </div>
              )}
              {activeTickets === 0 && custTechRequests.every(r => r.status === "Completed" || r.status === "Cancelled") && (
                <div className="flex items-start gap-2 bg-green-50 rounded-lg p-2">
                  <CheckCircle2 size={11} className="text-green-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-green-700 leading-snug">
                    No active issues. Strong retention candidate.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Spend Chart */}
          {spendData.length > 1 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Banknote size={13} className="text-[#cc0000]" />
                <h2 className="text-sm font-semibold text-gray-700">Load Spend Timeline</h2>
              </div>
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={spendData}>
                  <XAxis dataKey="date" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9 }} axisLine={false} tickLine={false} width={32} />
                  <Tooltip formatter={(v: number) => [`₱${v.toLocaleString()}`, "Load Amount"]} contentStyle={{ fontSize: 10, borderRadius: 6 }} />
                  <Area type="monotone" dataKey="amount" stroke="#cc0000" strokeWidth={2} fill="#cc0000" fillOpacity={0.1} dot={{ r: 3, fill: "#cc0000", stroke: "#fff", strokeWidth: 1.5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Account Details */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-2">
            <p className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
              <User size={11} className="text-[#cc0000]" /> Account Details
            </p>
            {[
              { label: "Account No.", value: customer.accountNumber, icon: Hash        },
              { label: "CCA No.",     value: customer.ccaNumber,     icon: ShieldCheck },
              { label: "Phone",       value: customer.phone,         icon: Phone       },
              { label: "Location",    value: customer.location,      icon: MapPin      },
              { label: "Since",       value: formatDate(customer.created_at), icon: Calendar },
              { label: "Last Load",   value: customer.lastLoadDate || "No record", icon: Tv },
              { label: "Plan Status", value: subStatus, icon: Tv,
                extra: subStatus === "Active" ? "text-green-600 font-bold" : subStatus === "Expired" ? "text-red-600 font-bold" : "text-amber-600 font-bold"
              },
              ...(latestTx ? [{ label: "Current Plan", value: latestTx.plan_name, icon: Tv }] : []),
            ].map((f) => (
              <div key={f.label} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <f.icon size={10} className="text-gray-300 flex-shrink-0" />
                  <p className="text-xs text-gray-400">{f.label}</p>
                </div>
                <p className={`text-xs font-semibold text-gray-800 text-right ${(f as { extra?: string }).extra ?? ""}`}>{f.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
