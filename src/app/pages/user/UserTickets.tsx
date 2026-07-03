import { useState } from "react";
import { useNavigate } from "react-router";
import { Ticket, ChevronRight, Flag, Clock, Loader, CheckCircle2, Inbox, Wrench, Calendar, AlertTriangle, X } from "lucide-react";
import { useAppStore, type TicketStatus, type TechStatus } from "../../data/store";

const STATUS_CONFIG: Record<TicketStatus, { label: string; classes: string; icon: React.ElementType }> = {
  "Received":     { label: "Received",     classes: "bg-red-100 text-red-700",    icon: Flag        },
  "Under Review": { label: "Under Review", classes: "bg-amber-100 text-amber-700", icon: Clock      },
  "Attending":    { label: "Attending",    classes: "bg-blue-100 text-blue-700",   icon: Loader     },
  "Completed":    { label: "Completed",    classes: "bg-green-100 text-green-700", icon: CheckCircle2 },
};

const CATEGORY_COLORS: Record<string, string> = {
  "Connection Issue":   "bg-orange-50 text-orange-600",
  "Technical Problem":  "bg-blue-50 text-blue-600",
  "Billing Concern":    "bg-purple-50 text-purple-600",
  "Technician Request": "bg-red-50 text-red-600",
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7)  return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? "s" : ""} ago`;
  return new Date(dateStr).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

export function UserTickets() {
  const navigate = useNavigate();
  const { tickets, techRequests, customers } = useAppStore();

  // Read current logged-in user from localStorage
  const accountNumber = localStorage.getItem("userAccountNumber") || "88773322";
  const customer = customers.find(c => c.accountNumber === accountNumber);
  const userId = customer?.id ?? 1;

  const myTickets = tickets.filter(t => t.accountNumber === accountNumber);

  const myTechRequests = techRequests
    .filter(r => r.accountNumber === accountNumber)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const [statusFilter, setStatusFilter] = useState<TicketStatus | "All">("All");
  const [sortBy, setSortBy] = useState("Newest");

  const isUnread = (id: number) => localStorage.getItem(`ticket_read_${id}`) !== "true";

  const openTicket = (id: number) => {
    localStorage.setItem(`ticket_read_${id}`, "true");
    navigate(`/user/tickets/${id}`);
  };

  const counts = {
    All:           myTickets.length,
    "Received":     myTickets.filter(t => t.status === "Received").length,
    "Under Review": myTickets.filter(t => t.status === "Under Review").length,
    "Attending":    myTickets.filter(t => t.status === "Attending").length,
    "Completed":    myTickets.filter(t => t.status === "Completed").length,
  };

  const filtered = myTickets
    .filter(t => statusFilter === "All" || t.status === statusFilter)
    .sort((a, b) =>
      sortBy === "Newest"
        ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        : new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

  // suppress unused variable warning
  void userId;

  return (
    <div className="min-h-screen bg-white pb-16">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <Ticket size={20} className="text-[#cc0000]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Support Tickets</h1>
            <p className="text-sm text-slate-500">Track and manage all your submitted concerns.</p>
          </div>
        </div>

        {/* Status summary strip */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {([
            { label: "Received",     count: counts["Received"],     color: "text-red-600",   bg: "bg-red-50",   border: "border-red-200"   },
            { label: "Under Review", count: counts["Under Review"], color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
            { label: "Attending",    count: counts["Attending"],    color: "text-blue-600",  bg: "bg-blue-50",  border: "border-blue-200"  },
            { label: "Completed",    count: counts["Completed"],    color: "text-green-600", bg: "bg-green-50", border: "border-green-200" },
          ] as const).map((s) => (
            <button
              key={s.label}
              onClick={() => setStatusFilter(statusFilter === s.label ? "All" : s.label as TicketStatus)}
              className={`rounded-xl border ${s.border} ${s.bg} px-3 py-3 text-center transition hover:shadow-sm`}
            >
              <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
              <p className={`text-xs font-semibold mt-0.5 ${s.color}`}>{s.label}</p>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TicketStatus | "All")}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#cc0000]"
          >
            <option value="All">All Statuses</option>
            {(["Received", "Under Review", "Attending", "Completed"] as TicketStatus[]).map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#cc0000]"
          >
            <option>Newest</option>
            <option>Oldest</option>
          </select>
          <span className="text-sm text-gray-400 ml-auto">{filtered.length} ticket{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {/* Ticket List */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Inbox size={40} className="mb-3 opacity-30" />
            <p className="font-semibold text-gray-500">No tickets found</p>
            <p className="text-sm mt-1">Submit a ticket from the Report a Problem page to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((t) => {
              const cfg = STATUS_CONFIG[t.status];
              const StatusIcon = cfg.icon;
              const unread   = isUnread(t.id);
              const catColor = CATEGORY_COLORS[t.category] || "bg-gray-100 text-gray-600";
              return (
                <div
                  key={t.id}
                  onClick={() => openTicket(t.id)}
                  className="bg-white border border-gray-200 hover:border-[#cc0000]/40 hover:shadow-md rounded-2xl p-4 cursor-pointer transition group"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      {unread && (
                        <span className="bg-[#cc0000] text-white text-[10px] px-2 py-0.5 rounded-full font-bold">NEW</span>
                      )}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${catColor}`}>
                        {t.category}
                      </span>
                    </div>
                    <span className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${cfg.classes}`}>
                      <StatusIcon size={10} />
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-gray-800 mb-1 group-hover:text-[#cc0000] transition-colors">
                    #{t.id} — {t.subject}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-[10px] text-gray-400">{timeAgo(t.created_at)}</p>
                    <span className="text-[10px] text-[#cc0000] font-semibold flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      View ticket <ChevronRight size={10} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Technician Requests Section ─────────────────────────── */}
        <div className="mt-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Wrench size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">My Technician Requests</h2>
              <p className="text-sm text-slate-500">Track your field service and repair requests.</p>
            </div>
          </div>

          {myTechRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400 border border-dashed border-gray-200 rounded-2xl">
              <Wrench size={32} className="mb-3 opacity-20" />
              <p className="font-semibold text-gray-500">No technician requests yet</p>
              <p className="text-sm mt-1">Submit a request to have a technician visit your area.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myTechRequests.map((r) => {
                const TECH_STATUS_CONFIG: Record<TechStatus, { classes: string; icon: React.ElementType }> = {
                  "Received":     { classes: "bg-red-100 text-red-700",    icon: Flag          },
                  "Under Review": { classes: "bg-amber-100 text-amber-700", icon: Clock        },
                  "Attending":    { classes: "bg-blue-100 text-blue-700",   icon: Loader       },
                  "Completed":    { classes: "bg-green-100 text-green-700", icon: CheckCircle2 },
                  "Cancelled":    { classes: "bg-gray-100 text-gray-500",   icon: X            },
                };
                const cfg = TECH_STATUS_CONFIG[r.status];
                const StatusIcon = cfg.icon;
                return (
                  <div key={r.id} className="bg-white border border-gray-200 rounded-2xl p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-800 flex-1 leading-snug">{r.issueDescription}</p>
                      <span className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${cfg.classes}`}>
                        <StatusIcon size={10} />
                        {r.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[10px] text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={9} /> Submitted: {r.created_at.split(" ")[0]}
                      </span>
                      {r.scheduledDate && (
                        <span className="flex items-center gap-1 text-blue-500 font-semibold">
                          📅 Scheduled: {r.scheduledDate}
                        </span>
                      )}
                      {r.assignedTech && (
                        <span className="flex items-center gap-1 text-green-600 font-semibold">
                          👤 {r.assignedTech}
                        </span>
                      )}
                      {!r.assignedTech && r.status !== "Completed" && r.status !== "Cancelled" && (
                        <span className="text-amber-500">Technician not yet assigned</span>
                      )}
                    </div>
                    {(r.status === "Attending" || r.status === "Under Review") && (
                      <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 flex items-center gap-2">
                        <AlertTriangle size={11} className="text-blue-500 flex-shrink-0" />
                        <p className="text-[10px] text-blue-700">Our team is working on your request. You will be notified once a technician is assigned.</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
