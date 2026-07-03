import { useState } from "react";
import { Eye, MessageSquare, X, Send, ChevronRight, MapPin, CheckCircle2, Clock, Loader, Flag } from "lucide-react";
import { useAppStore, type Ticket, type TicketStatus, type CoverageLocation } from "../data/store";

const LOCATIONS: CoverageLocation[] = ["Balayan", "Calaca", "Lian", "Calatagan", "Nasugbu", "Lemery"];

const STATUS_OPTIONS: TicketStatus[] = ["Received", "Under Review", "Attending", "Completed"];

const statusStyle: Record<TicketStatus, string> = {
  "Received":     "bg-red-100 text-red-700",
  "Under Review": "bg-amber-100 text-amber-700",
  "Attending":    "bg-blue-100 text-blue-700",
  "Completed":    "bg-green-100 text-green-700",
};

const statusIcon: Record<TicketStatus, React.ReactNode> = {
  "Received":     <Flag       size={10} className="text-red-500" />,
  "Under Review": <Clock      size={10} className="text-amber-500" />,
  "Attending":    <Loader     size={10} className="text-blue-500" />,
  "Completed":    <CheckCircle2 size={10} className="text-green-500" />,
};

const categoryBadge: Record<string, string> = {
  "Billing Concern":    "bg-purple-50 text-purple-700",
  "Technical Problem":  "bg-blue-50 text-blue-700",
  "Connection Issue":   "bg-orange-50 text-orange-700",
  "Technician Request": "bg-red-50 text-red-700",
};

export function Tickets() {
  const { tickets, ticketMessages, updateTicketStatus, addTicketMessage, addNotification } = useAppStore();
  const [locationTab, setLocationTab] = useState<"All" | CoverageLocation>("All");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "All">("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [newMsg, setNewMsg] = useState("");

  // Filtered list
  const filtered = tickets.filter((t) => {
    const matchLoc    = locationTab === "All" || t.location === locationTab;
    const matchStatus = statusFilter === "All" || t.status === statusFilter;
    const matchCat    = categoryFilter === "All" || t.category === categoryFilter;
    return matchLoc && matchStatus && matchCat;
  });

  // KPI counts — scoped to current location tab
  const scopedTickets = locationTab === "All" ? tickets : tickets.filter(t => t.location === locationTab);
  const counts: Record<TicketStatus, number> = {
    "Received":     scopedTickets.filter(t => t.status === "Received").length,
    "Under Review": scopedTickets.filter(t => t.status === "Under Review").length,
    "Attending":    scopedTickets.filter(t => t.status === "Attending").length,
    "Completed":    scopedTickets.filter(t => t.status === "Completed").length,
  };

  const openTicket = (t: Ticket) => {
    setSelectedTicket(t);
    setNewMsg("");
  };

  const handleUpdateStatus = (ticketId: number, status: TicketStatus) => {
    updateTicketStatus(ticketId, status);
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket((prev) => prev ? { ...prev, status } : prev);
    }
    // Notify the subscriber about the status change
    const ticket = tickets.find((t) => t.id === ticketId);
    if (ticket) {
      const msgs: Record<TicketStatus, string> = {
        "Received":     `Your ticket #${ticketId} ("${ticket.subject}") has been received by our team.`,
        "Under Review": `Your ticket #${ticketId} ("${ticket.subject}") is now Under Review.`,
        "Attending":    `Our team is now Attending to your ticket #${ticketId} ("${ticket.subject}").`,
        "Completed":    `✅ Your ticket #${ticketId} ("${ticket.subject}") has been resolved and closed.`,
      };
      addNotification({
        account_number: ticket.accountNumber,
        message:        msgs[status],
        type:           status === "Completed" ? "success" : "info",
        read:           false,
        created_at:     new Date().toISOString().replace("T", " ").slice(0, 19),
      });
    }
  };

  const sendMessage = () => {
    if (!newMsg.trim() || !selectedTicket) return;
    addTicketMessage(selectedTicket.id, {
      sender_role: "admin",
      message: newMsg.trim(),
      created_at: new Date().toISOString().replace("T", " ").slice(0, 19),
    });
    setNewMsg("");
  };

  const messages = selectedTicket ? (ticketMessages[selectedTicket.id] || []) : [];

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-800">Support Tickets</h1>
          <p className="text-xs text-gray-500 mt-0.5">View, manage, and respond to subscriber support tickets across all coverage areas</p>
        </div>
      </div>

      {/* KPI Cards — reactive to location tab */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {STATUS_OPTIONS.map((s) => (
          <div
            key={s}
            onClick={() => setStatusFilter(statusFilter === s ? "All" : s)}
            className={`bg-white rounded-xl p-4 shadow-sm border cursor-pointer hover:shadow-md transition-all ${statusFilter === s ? "border-[#cc0000] ring-1 ring-red-100" : "border-gray-100"}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-6 h-6 rounded flex items-center justify-center ${
                s === "Received" ? "bg-red-50" : s === "Under Review" ? "bg-amber-50" : s === "Attending" ? "bg-blue-50" : "bg-green-50"
              }`}>
                {statusIcon[s]}
              </div>
              <p className="text-xs text-gray-500">{s}</p>
            </div>
            <p className={`text-2xl font-bold ${
              s === "Received" ? "text-red-600" : s === "Under Review" ? "text-amber-600" : s === "Attending" ? "text-blue-600" : "text-green-600"
            }`}>{counts[s]}</p>
            {locationTab !== "All" && <p className="text-gray-400 mt-0.5" style={{ fontSize: "10px" }}>{locationTab} only</p>}
          </div>
        ))}
      </div>

      {/* Location Tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {(["All", ...LOCATIONS] as const).map((loc) => (
          <button
            key={loc}
            onClick={() => setLocationTab(loc)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1 ${
              locationTab === loc ? "bg-[#cc0000] text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-red-200 hover:text-red-600"
            }`}
          >
            {loc !== "All" && <MapPin size={10} />}
            {loc}
            {loc !== "All" && (
              <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold ${locationTab === loc ? "bg-white/20" : "bg-gray-100 text-gray-500"}`}>
                {tickets.filter(t => t.location === loc).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-3">
        {/* Ticket List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="flex gap-1.5 flex-wrap">
              {(["All", ...STATUS_OPTIONS] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f as TicketStatus | "All")}
                  className={`text-xs px-2.5 py-1.5 rounded-md transition-colors ${statusFilter === f ? "bg-[#cc0000] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                >{f}</button>
              ))}
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 outline-none bg-white ml-auto"
            >
              <option value="All">All Categories</option>
              {["Billing Concern", "Technical Problem", "Connection Issue", "Technician Request"].map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["ID", "Account Name", "Subject", "Category", "Location", "Status", "Created", ""].map((h) => (
                    <th key={h} className="text-left py-2.5 px-3 text-gray-500 font-semibold uppercase tracking-wide" style={{ fontSize: "10px" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr
                    key={t.id}
                    className={`border-b border-gray-50 hover:bg-gray-50 last:border-0 cursor-pointer ${selectedTicket?.id === t.id ? "bg-red-50/40" : ""}`}
                    onClick={() => openTicket(t)}
                  >
                    <td className="py-2 px-3 font-mono font-semibold text-gray-700">#{t.id}</td>
                    <td className="py-2 px-3 font-medium text-gray-800 whitespace-nowrap">{t.accountName}</td>
                    <td className="py-2 px-3 text-gray-600 max-w-[150px] truncate">{t.subject}</td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${categoryBadge[t.category] || "bg-gray-100 text-gray-600"}`}>
                        {t.category}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-1">
                        <MapPin size={9} className="text-gray-400 flex-shrink-0" />
                        <span className="text-gray-500 whitespace-nowrap">{t.location}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-1">
                        {statusIcon[t.status]}
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${statusStyle[t.status]}`}>{t.status}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-gray-400 whitespace-nowrap" style={{ fontSize: "10px" }}>{t.created_at.split(" ")[0]}</td>
                    <td className="py-2 px-3">
                      <ChevronRight size={13} className="text-gray-300" />
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="py-10 text-center text-gray-400 text-xs">No tickets found for the selected filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-2">{filtered.length} ticket{filtered.length !== 1 ? "s" : ""} shown</p>
        </div>

        {/* Ticket Detail + Chat Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden" style={{ minHeight: "380px" }}>
          {!selectedTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
              <MessageSquare size={32} className="text-gray-200 mb-3" />
              <p className="text-xs font-medium text-gray-500">Select a ticket to view details and chat</p>
            </div>
          ) : (
            <>
              {/* Ticket Header */}
              <div className="px-4 py-3 border-b border-gray-100 flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-gray-400">#{selectedTicket.id}</span>
                    <div className="flex items-center gap-1">
                      {statusIcon[selectedTicket.status]}
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${statusStyle[selectedTicket.status]}`}>{selectedTicket.status}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin size={9} className="text-gray-400" />
                      <span className="text-xs text-gray-500">{selectedTicket.location}</span>
                    </div>
                  </div>
                  <p className="text-xs font-bold text-gray-800 mt-1 leading-snug">{selectedTicket.subject}</p>
                  <p className="text-gray-500 mt-0.5" style={{ fontSize: "10px" }}>
                    {selectedTicket.accountName} · {selectedTicket.accountNumber}
                  </p>
                  <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium ${categoryBadge[selectedTicket.category]}`}>
                    {selectedTicket.category}
                  </span>
                </div>
                <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-gray-600 p-1">
                  <X size={14} />
                </button>
              </div>

              {/* Status Update */}
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs text-gray-500 mb-1.5">Update Status:</p>
                <div className="flex gap-1.5 flex-wrap">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleUpdateStatus(selectedTicket.id, s)}
                      className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                        selectedTicket.status === s
                          ? "border-[#cc0000] bg-red-50 text-[#cc0000]"
                          : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >{s}</button>
                  ))}
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50/50" style={{ maxHeight: "240px" }}>
                {messages.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center mt-6">No messages yet.</p>
                ) : messages.map((m) => {
                  const isAdmin = m.sender_role === "admin";
                  return (
                    <div key={m.id} className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] px-3 py-2 rounded-xl text-xs ${isAdmin ? "bg-[#cc0000] text-white rounded-br-sm" : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm"}`}>
                        <p className="whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
                        <p className={`text-right mt-1 ${isAdmin ? "text-red-200" : "text-gray-400"}`} style={{ fontSize: "9px" }}>{m.created_at}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Message Input */}
              <div className="p-3 border-t border-gray-100">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    placeholder="Type a reply..."
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#cc0000] focus:ring-1 focus:ring-red-100"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMsg.trim()}
                    className="bg-[#cc0000] hover:bg-red-700 text-white px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Send size={13} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}