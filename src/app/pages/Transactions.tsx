import { useState } from "react";
import { Search, Download, Filter, ArrowLeftRight, MapPin, CheckCircle2, Clock, XCircle, AlertCircle } from "lucide-react";
import { useAppStore } from "../data/store";

const statusStyle: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  pending:   "bg-amber-100 text-amber-700",
  failed:    "bg-red-100 text-red-600",
  cancelled: "bg-gray-100 text-gray-600",
};

const statusLabel: Record<string, string> = {
  completed: "Completed", pending: "Pending", failed: "Failed", cancelled: "Cancelled",
};

const statusIcons: Record<string, React.ReactNode> = {
  completed: <CheckCircle2 size={10} className="text-green-600" />,
  pending:   <Clock       size={10} className="text-amber-500" />,
  failed:    <AlertCircle size={10} className="text-red-500" />,
  cancelled: <XCircle     size={10} className="text-gray-400" />,
};

export function Transactions() {
  const { transactions } = useAppStore();
  const [search,        setSearch]        = useState("");
  const [statusFilter,  setStatusFilter]  = useState("All");
  const [methodFilter,  setMethodFilter]  = useState("All");
  const [locationFilter, setLocationFilter] = useState("All");

  const filtered = transactions.filter((t) => {
    const q = search.toLowerCase();
    const matchSearch =
      t.account_name.toLowerCase().includes(q) ||
      t.reference_no.toLowerCase().includes(q) ||
      t.account_number.toLowerCase().includes(q) ||
      t.plan_name.toLowerCase().includes(q);
    const matchStatus   = statusFilter   === "All" || t.status === statusFilter.toLowerCase();
    const matchMethod   = methodFilter   === "All" || t.payment_method === methodFilter;
    const matchLocation = locationFilter === "All" || t.location === locationFilter;
    return matchSearch && matchStatus && matchMethod && matchLocation;
  });

  const totalRevenue    = filtered.filter(t => t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const completedCount  = filtered.filter(t => t.status === "completed").length;
  const pendingCount    = filtered.filter(t => t.status === "pending").length;
  const failedCount     = filtered.filter(t => t.status === "failed" || t.status === "cancelled").length;

  const exportCSV = () => {
    const headers = ["Reference No.", "Account No.", "Account Name", "Plan", "Amount", "Payment Method", "Location", "Processed By", "Transaction Date", "Expiry Date", "Status"];
    const rows = filtered.map(t => [
      t.reference_no, t.account_number, t.account_name, t.plan_name,
      t.amount, t.payment_method, t.location, t.processed_by,
      t.transaction_date, t.expiry_date, t.status,
    ]);
    const csvContent = [headers, ...rows]
      .map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cignalcare_transactions_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-800">Transactions</h1>
          <p className="text-xs text-gray-500 mt-0.5">Prepaid load transaction history — all records across coverage areas</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs px-4 py-2 rounded-md transition-colors">
          <Download size={14} />
          Export CSV
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Revenue",    value: `₱${totalRevenue.toLocaleString()}`, color: "text-green-600", icon: <CheckCircle2 size={14} className="text-green-500" /> },
          { label: "Completed",        value: completedCount,                       color: "text-blue-600",  icon: <CheckCircle2 size={14} className="text-blue-400"  /> },
          { label: "Pending",          value: pendingCount,                         color: "text-amber-600", icon: <Clock       size={14} className="text-amber-400" /> },
          { label: "Failed/Cancelled", value: failedCount,                          color: "text-red-600",   icon: <AlertCircle size={14} className="text-red-400"   /> },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-1">
              {s.icon}
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters + Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <div className="flex items-center gap-2 bg-gray-100 rounded-md px-3 py-2 flex-1 max-w-xs">
            <Search size={14} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search name, reference, account..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-xs text-gray-600 placeholder-gray-400 outline-none w-full"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={13} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 outline-none bg-white"
            >
              {["All", "Completed", "Pending", "Failed", "Cancelled"].map(s => <option key={s}>{s}</option>)}
            </select>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 outline-none bg-white"
            >
              {["All", "Cash", "GCash", "Maya"].map(s => <option key={s}>{s}</option>)}
            </select>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 outline-none bg-white"
            >
              {["All", "Balayan", "Calaca", "Lian", "Calatagan", "Nasugbu", "Lemery"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <span className="text-xs text-gray-400 ml-auto">{filtered.length} record(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {["Reference No.", "Account No.", "Account Name", "Plan", "Amount", "Payment", "Location", "Processed By", "Date", "Expiry", "Status"].map((h) => (
                  <th key={h} className="text-left py-2.5 px-3 text-gray-500 font-semibold uppercase tracking-wide whitespace-nowrap" style={{ fontSize: "10px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50 last:border-0">
                  <td className="py-2 px-3 font-mono text-gray-600 whitespace-nowrap" style={{ fontSize: "10px" }}>{t.reference_no}</td>
                  <td className="py-2 px-3 font-mono text-gray-600">{t.account_number}</td>
                  <td className="py-2 px-3 font-semibold text-gray-800 whitespace-nowrap">{t.account_name}</td>
                  <td className="py-2 px-3">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap">{t.plan_name}</span>
                  </td>
                  <td className="py-2 px-3 font-bold text-gray-900 whitespace-nowrap">₱{t.amount.toLocaleString()}</td>
                  <td className="py-2 px-3 text-gray-600">{t.payment_method}</td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-1">
                      <MapPin size={9} className="text-gray-400 flex-shrink-0" />
                      <span className="text-gray-500 whitespace-nowrap">{t.location}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3 text-gray-500 whitespace-nowrap">{t.processed_by}</td>
                  <td className="py-2 px-3 text-gray-400 whitespace-nowrap" style={{ fontSize: "10px" }}>{t.transaction_date}</td>
                  <td className="py-2 px-3 text-gray-400 whitespace-nowrap">{t.expiry_date}</td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-1">
                      {statusIcons[t.status]}
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${statusStyle[t.status]}`}>
                        {statusLabel[t.status]}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={11} className="py-10 text-center text-gray-400 text-xs">No transactions found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}