import { useState } from "react";
import { Eye, MapPin, Phone, X, Wrench, Calendar, CheckCircle2, Clock, Loader, Flag, AlertTriangle } from "lucide-react";
import { useAppStore, type TechRequest, type TechStatus, type CoverageLocation } from "../data/store";

const LOCATIONS: CoverageLocation[] = ["Balayan", "Calaca", "Lian", "Calatagan", "Nasugbu", "Lemery"];
const STATUS_OPTIONS: TechStatus[] = ["Received", "Under Review", "Attending", "Completed", "Cancelled"];

const statusStyle: Record<TechStatus, string> = {
  "Received":     "bg-red-100 text-red-700",
  "Under Review": "bg-amber-100 text-amber-700",
  "Attending":    "bg-blue-100 text-blue-700",
  "Completed":    "bg-green-100 text-green-700",
  "Cancelled":    "bg-gray-100 text-gray-500",
};

const statusIcon: Record<TechStatus, React.ReactNode> = {
  "Received":     <Flag       size={12} className="text-red-500" />,
  "Under Review": <Clock      size={12} className="text-amber-500" />,
  "Attending":    <Loader     size={12} className="text-blue-500" />,
  "Completed":    <CheckCircle2 size={12} className="text-green-500" />,
  "Cancelled":    <X          size={12} className="text-gray-400" />,
};

export function TechnicianRequests() {
  const { techRequests, updateTechRequestStatus, addNotification } = useAppStore();
  const [locationTab, setLocationTab]   = useState<"All" | CoverageLocation>("All");
  const [statusFilter, setStatusFilter] = useState<TechStatus | "All">("All");
  const [selected, setSelected]         = useState<TechRequest | null>(null);

  const filtered = techRequests.filter((r) => {
    const matchLoc    = locationTab === "All" || r.location === locationTab;
    const matchStatus = statusFilter === "All" || r.status === statusFilter;
    return matchLoc && matchStatus;
  });

  const scopedRequests = locationTab === "All" ? techRequests : techRequests.filter(r => r.location === locationTab);
  const counts: Record<TechStatus, number> = {
    "Received":     scopedRequests.filter(r => r.status === "Received").length,
    "Under Review": scopedRequests.filter(r => r.status === "Under Review").length,
    "Attending":    scopedRequests.filter(r => r.status === "Attending").length,
    "Completed":    scopedRequests.filter(r => r.status === "Completed").length,
    "Cancelled":    scopedRequests.filter(r => r.status === "Cancelled").length,
  };

  const handleUpdateStatus = (id: number, status: TechStatus) => {
    updateTechRequestStatus(id, status);
    if (selected?.id === id) setSelected((prev) => prev ? { ...prev, status } : prev);

    // Notify the subscriber about the tech request status change
    const req = techRequests.find((r) => r.id === id);
    if (req) {
      const msgs: Partial<Record<TechStatus, string>> = {
        "Under Review": `Your technician request #${id} is now Under Review by our team.`,
        "Attending":    `A technician has been assigned and is Attending to your request #${id}.`,
        "Completed":    `✅ Your technician request #${id} has been Completed. Thank you for your patience.`,
        "Cancelled":    `❌ Your technician request #${id} has been Cancelled. Please contact our office for more info.`,
      };
      const message = msgs[status];
      if (message) {
        addNotification({
          account_number: req.accountNumber,
          message,
          type:    status === "Completed" ? "success" : status === "Cancelled" ? "error" : "info",
          read:    false,
          created_at: new Date().toISOString().replace("T", " ").slice(0, 19),
        });
      }
    }
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-800">Technician Requests</h1>
          <p className="text-xs text-gray-500 mt-0.5">Manage field service and installation requests across all coverage areas</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {([
          { s: "Received",     color: "text-red-600",   bg: "bg-red-50"   },
          { s: "Under Review", color: "text-amber-600", bg: "bg-amber-50" },
          { s: "Attending",    color: "text-blue-600",  bg: "bg-blue-50"  },
          { s: "Completed",    color: "text-green-600", bg: "bg-green-50" },
          { s: "Cancelled",    color: "text-gray-500",  bg: "bg-gray-50"  },
        ] as const).map(({ s, color, bg }) => (
          <div
            key={s}
            onClick={() => setStatusFilter(statusFilter === s ? "All" : s as TechStatus)}
            className={`bg-white rounded-xl p-4 shadow-sm border cursor-pointer hover:shadow-md transition-all ${statusFilter === s ? "border-[#cc0000] ring-1 ring-red-100" : "border-gray-100"}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-6 h-6 rounded flex items-center justify-center ${bg}`}>
                {statusIcon[s as TechStatus]}
              </div>
              <p className="text-xs text-gray-500 truncate">{s}</p>
            </div>
            <p className={`text-2xl font-bold ${color}`}>{counts[s as TechStatus]}</p>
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
                {techRequests.filter(r => r.location === loc).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-3">
        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          {/* Status filter pills */}
          <div className="flex gap-1.5 flex-wrap mb-3">
            {(["All", ...STATUS_OPTIONS] as const).map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f as TechStatus | "All")}
                className={`text-xs px-2.5 py-1.5 rounded-md transition-colors ${statusFilter === f ? "bg-[#cc0000] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
              >{f}</button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["ID", "Contact Name", "Account No.", "Location", "Issue (Summary)", "Status", "Scheduled", ""].map((h) => (
                    <th key={h} className="text-left py-2.5 px-3 text-gray-500 font-semibold uppercase tracking-wide whitespace-nowrap" style={{ fontSize: "10px" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    className={`border-b border-gray-50 hover:bg-gray-50 last:border-0 cursor-pointer ${selected?.id === r.id ? "bg-red-50/30" : ""}`}
                    onClick={() => setSelected(selected?.id === r.id ? null : r)}
                  >
                    <td className="py-2 px-3 font-mono font-semibold text-gray-600">#{r.id}</td>
                    <td className="py-2 px-3 font-semibold text-gray-800 whitespace-nowrap">{r.contactName}</td>
                    <td className="py-2 px-3 font-mono text-gray-600">{r.accountNumber}</td>
                    <td className="py-2 px-3 text-gray-500">
                      <div className="flex items-center gap-1">
                        <MapPin size={10} className="text-gray-400 flex-shrink-0" />
                        <span className="whitespace-nowrap">{r.location}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-gray-600 max-w-[150px] truncate">{r.issueDescription}</td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-1">
                        {statusIcon[r.status]}
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${statusStyle[r.status]}`}>{r.status}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-gray-400 whitespace-nowrap">{r.scheduledDate || "—"}</td>
                    <td className="py-2 px-3">
                      <button onClick={(e) => { e.stopPropagation(); setSelected(r); }} className="text-blue-500 hover:text-blue-700 p-1 rounded hover:bg-blue-50 transition-colors">
                        <Eye size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="py-10 text-center text-gray-400 text-xs">No technician requests found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-2">{filtered.length} request{filtered.length !== 1 ? "s" : ""} shown</p>
        </div>

        {/* Detail Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          {!selected ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
              <Wrench size={32} className="text-gray-200 mb-3" />
              <p className="text-xs font-medium text-gray-500">Select a request to view full details</p>
            </div>
          ) : (
            <>
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <div>
                  <p className="text-xs font-bold text-gray-800">Request #{selected.id}</p>
                  <p className="text-gray-500" style={{ fontSize: "10px" }}>Submitted: {selected.created_at}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 p-1"><X size={14} /></button>
              </div>

              <div className="p-4 space-y-3 overflow-y-auto flex-1">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Contact Name", value: selected.contactName },
                    { label: "Account No.",  value: selected.accountNumber },
                  ].map((f) => (
                    <div key={f.label} className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
                      <p className="text-gray-400 uppercase tracking-wide" style={{ fontSize: "9px" }}>{f.label}</p>
                      <p className="text-xs font-semibold text-gray-800 mt-0.5">{f.value}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
                  <div className="flex items-center gap-1 mb-0.5">
                    <Phone size={10} className="text-gray-400" />
                    <p className="text-gray-400 uppercase tracking-wide" style={{ fontSize: "9px" }}>Contact Phone</p>
                  </div>
                  <p className="text-xs font-semibold text-gray-800">{selected.contactPhone}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
                  <div className="flex items-center gap-1 mb-0.5">
                    <MapPin size={10} className="text-gray-400" />
                    <p className="text-gray-400 uppercase tracking-wide" style={{ fontSize: "9px" }}>Service Address</p>
                  </div>
                  <p className="text-xs font-semibold text-gray-800">{selected.barangay}</p>
                </div>

                <div className="bg-amber-50 rounded-lg p-2.5 border border-amber-100">
                  <div className="flex items-center gap-1 mb-1">
                    <AlertTriangle size={10} className="text-amber-500" />
                    <p className="text-amber-600 uppercase tracking-wide font-semibold" style={{ fontSize: "9px" }}>Issue Description</p>
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed">{selected.issueDescription}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
                    <p className="text-gray-400 uppercase tracking-wide" style={{ fontSize: "9px" }}>Assigned Technician</p>
                    <p className="text-xs font-semibold text-gray-800 mt-0.5">
                      {selected.assignedTech || <span className="text-red-400 italic">Unassigned</span>}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
                    <p className="text-gray-400 uppercase tracking-wide" style={{ fontSize: "9px" }}>Scheduled Date</p>
                    <p className="text-xs font-semibold text-gray-800 mt-0.5">{selected.scheduledDate || "—"}</p>
                  </div>
                </div>

                {/* Status Update */}
                <div>
                  <label className="block text-xs text-gray-500 font-medium mb-1.5" style={{ fontSize: "10px" }}>Update Status</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {STATUS_OPTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => handleUpdateStatus(selected.id, s)}
                        className={`py-2 rounded-lg border text-xs font-medium transition-colors flex items-center justify-center gap-1 ${
                          selected.status === s ? "border-[#cc0000] bg-red-50 text-[#cc0000]" : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {statusIcon[s]}
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {selected.updated_at && (
                  <p className="text-gray-400 text-center" style={{ fontSize: "10px" }}>Last updated: {selected.updated_at}</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}