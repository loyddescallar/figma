import { useState } from "react";
import { Search, Plus, Pencil, Trash2, X, Users, MapPin, ExternalLink, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { useNavigate } from "react-router";
import { useAppStore, getCustomerActivityStatus, type Customer, type CoverageLocation } from "../data/store";

const LOCATIONS: CoverageLocation[] = ["Balayan", "Calaca", "Lian", "Calatagan", "Nasugbu", "Lemery"];

const activityStyle = {
  "Active":   { badge: "bg-green-100 text-green-700",  icon: <CheckCircle2 size={10} className="text-green-600" />,  dot: "bg-green-500" },
  "At Risk":  { badge: "bg-amber-100 text-amber-700",  icon: <AlertTriangle size={10} className="text-amber-500" />, dot: "bg-amber-400" },
  "Inactive": { badge: "bg-gray-100 text-gray-600",    icon: <XCircle size={10} className="text-gray-400" />,        dot: "bg-gray-400" },
};

const EMPTY_FORM = { accountName: "", accountNumber: "", ccaNumber: "", address: "", phone: "", location: "Balayan" as CoverageLocation };
type Mode = "view" | "add" | "edit" | "delete" | null;

export function Customers() {
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useAppStore();
  const [search,     setSearch]     = useState("");
  const [locationTab, setLocationTab] = useState<"All" | CoverageLocation>("All");
  const [mode,       setMode]       = useState<Mode>(null);
  const [selected,   setSelected]   = useState<Customer | null>(null);
  const [form,       setForm]       = useState({ ...EMPTY_FORM });
  const [formError,  setFormError]  = useState("");
  const [ccaQuery,   setCcaQuery]   = useState("");
  const [ccaResult,  setCcaResult]  = useState<Customer | null | "not-found">(null);
  const navigate = useNavigate();

  // Filtered customers
  const byLocation = locationTab === "All" ? customers : customers.filter(c => c.location === locationTab);
  const filtered = byLocation.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.accountName.toLowerCase().includes(q) ||
      c.accountNumber.toLowerCase().includes(q) ||
      c.ccaNumber.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q)
    );
  });

  // KPI counts (all customers, not filtered)
  const thisMonth = "2026-03";
  const totalAll  = customers.length;
  const thisMonthCount = customers.filter(c => c.created_at.startsWith(thisMonth)).length;
  const activeCount   = customers.filter(c => getCustomerActivityStatus(c.lastLoadDate) === "Active").length;
  const atRiskCount   = customers.filter(c => getCustomerActivityStatus(c.lastLoadDate) === "At Risk").length;
  const inactiveCount = customers.filter(c => getCustomerActivityStatus(c.lastLoadDate) === "Inactive").length;

  const openModal = (m: Mode, c?: Customer) => {
    setMode(m);
    setSelected(c || null);
    setFormError("");
    if (m === "edit" && c) setForm({ accountName: c.accountName, accountNumber: c.accountNumber, ccaNumber: c.ccaNumber, address: c.address, phone: c.phone, location: c.location });
    else if (m === "add") setForm({ ...EMPTY_FORM });
  };
  const closeModal = () => { setMode(null); setSelected(null); setFormError(""); };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleAdd = () => {
    if (!form.accountName.trim() || !form.accountNumber.trim() || !form.ccaNumber.trim()) {
      setFormError("Account name, account number, and CCA number are required."); return;
    }
    addCustomer({ ...form, role: "user", created_at: new Date().toISOString().split("T")[0], lastLoadDate: null });
    closeModal();
  };

  const handleEdit = () => {
    if (!form.accountName.trim() || !form.accountNumber.trim() || !form.ccaNumber.trim()) {
      setFormError("Account name, account number, and CCA number are required."); return;
    }
    updateCustomer(selected!.id, form);
    closeModal();
  };

  const handleDelete = () => {
    deleteCustomer(selected!.id);
    closeModal();
  };

  const handleCcaSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = ccaQuery.trim().toLowerCase();
    if (!q) return;
    const found = customers.find(c => c.accountNumber.toLowerCase() === q || c.ccaNumber.toLowerCase() === q);
    setCcaResult(found ?? "not-found");
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-800">Customers</h1>
          <p className="text-xs text-gray-500 mt-0.5">Registered Descallar Satellite Services accounts across all coverage areas</p>
        </div>
        <button
          onClick={() => openModal("add")}
          className="flex items-center gap-1.5 bg-[#cc0000] hover:bg-red-700 text-white text-xs px-4 py-2 rounded-md transition-colors"
        >
          <Plus size={14} />
          Add Customer
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: "Total Customers",      value: totalAll,       color: "text-gray-800", icon: <Users size={15} className="text-gray-400" /> },
          { label: "Registered This Month", value: thisMonthCount, color: "text-blue-600", icon: <Users size={15} className="text-blue-400" /> },
          { label: "Active Accounts",       value: activeCount,    color: "text-green-600",icon: <CheckCircle2 size={15} className="text-green-500" /> },
          { label: "At Risk",               value: atRiskCount,    color: "text-amber-600",icon: <AlertTriangle size={15} className="text-amber-500" /> },
          { label: "Inactive Accounts",     value: inactiveCount,  color: "text-gray-500", icon: <XCircle size={15} className="text-gray-400" /> },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              {s.icon}
              <p className="text-xs text-gray-500 leading-tight">{s.label}</p>
            </div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* CCA / Account Inquiry */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <Search size={15} className="text-[#cc0000]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-700">CCA / Account Inquiry</h2>
            <p className="text-xs text-gray-400">Look up a subscriber by Account Number or CCA Number</p>
          </div>
        </div>
        <form onSubmit={handleCcaSearch} className="flex gap-2 max-w-lg">
          <input
            type="text"
            value={ccaQuery}
            onChange={(e) => { setCcaQuery(e.target.value); if (!e.target.value) setCcaResult(null); }}
            placeholder="e.g. 88773322 or CCA-1002"
            className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:border-[#cc0000] transition-colors"
          />
          <button type="submit" className="bg-[#cc0000] text-white text-xs px-5 py-2.5 rounded-lg hover:bg-red-700 transition-colors font-medium flex-shrink-0">
            Search
          </button>
        </form>
        {ccaResult === "not-found" && (
          <div className="mt-2.5 text-xs px-3 py-2.5 rounded-lg max-w-lg bg-red-50 text-red-600 border border-red-100">
            ❌ No record found for "<span className="font-mono">{ccaQuery}</span>"
          </div>
        )}
        {ccaResult && ccaResult !== "not-found" && (() => {
          const s = getCustomerActivityStatus(ccaResult.lastLoadDate);
          return (
            <div className="mt-2.5 max-w-lg bg-green-50 border border-green-100 rounded-lg px-4 py-3">
              <p className="text-xs text-green-700 font-semibold mb-2">✅ Record Found</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                {[
                  { label: "Account Name",  value: ccaResult.accountName },
                  { label: "Account No.",   value: ccaResult.accountNumber },
                  { label: "CCA No.",       value: ccaResult.ccaNumber },
                  { label: "Phone",         value: ccaResult.phone },
                  { label: "Location",      value: ccaResult.location },
                  { label: "Registered",    value: ccaResult.created_at },
                ].map((f) => (
                  <div key={f.label}>
                    <span className="text-gray-400" style={{ fontSize: "9px" }}>{f.label}</span>
                    <p className="text-xs text-gray-800 font-medium">{f.value}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${activityStyle[s].badge}`}>
                  {activityStyle[s].icon} {s}
                </span>
                <button onClick={() => navigate(`/customers/${ccaResult.id}`)} className="flex items-center gap-1 text-xs text-[#cc0000] hover:underline">
                  <ExternalLink size={11} /> View Full Profile
                </button>
              </div>
            </div>
          );
        })()}
        <p className="text-gray-300 mt-2" style={{ fontSize: "10px" }}>
          Try: <span className="font-mono">88773322</span> · <span className="font-mono">CCA-2001</span> · <span className="font-mono">88003001</span>
        </p>
      </div>

      {/* Location Tabs + Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        {/* Top: search + location tabs */}
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <div className="flex items-center gap-2 bg-gray-100 rounded-md px-3 py-2 flex-1 max-w-xs">
            <Search size={14} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search name, account, CCA, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-xs text-gray-600 placeholder-gray-400 outline-none w-full"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {(["All", ...LOCATIONS] as const).map((loc) => (
              <button
                key={loc}
                onClick={() => setLocationTab(loc)}
                className={`text-xs px-2.5 py-1.5 rounded-md font-medium transition-colors ${locationTab === loc ? "bg-[#cc0000] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
              >
                {loc}
                {loc !== "All" && (
                  <span className={`ml-1 ${locationTab === loc ? "text-red-200" : "text-gray-400"}`}>
                    ({customers.filter(c => c.location === loc).length})
                  </span>
                )}
              </button>
            ))}
          </div>
          <span className="text-xs text-gray-400 ml-auto">Showing {filtered.length} of {byLocation.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {["Account Name", "Account No.", "CCA No.", "Phone", "Location", "Status", "Registered", "Actions"].map((h) => (
                  <th key={h} className="text-left py-2.5 px-3 text-gray-500 font-semibold uppercase tracking-wide" style={{ fontSize: "10px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const s = getCustomerActivityStatus(c.lastLoadDate);
                return (
                  <tr key={c.id} className={`border-b border-gray-50 hover:bg-gray-50 last:border-0`}>
                    <td className="py-2 px-3 font-semibold text-gray-800">{c.accountName}</td>
                    <td className="py-2 px-3 font-mono text-gray-600">{c.accountNumber}</td>
                    <td className="py-2 px-3 font-mono text-gray-600">{c.ccaNumber}</td>
                    <td className="py-2 px-3 text-gray-600">{c.phone}</td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-1">
                        <MapPin size={10} className="text-gray-400 flex-shrink-0" />
                        <span className="text-gray-500">{c.location}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-1">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activityStyle[s].dot}`} />
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${activityStyle[s].badge}`}>{s}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-gray-400">{c.created_at}</td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => navigate(`/customers/${c.id}`)} className="text-[#cc0000] hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors" title="Full Profile"><ExternalLink size={13} /></button>
                        <button onClick={() => openModal("edit", c)} className="text-amber-500 hover:text-amber-700 p-1 rounded hover:bg-amber-50 transition-colors" title="Edit"><Pencil size={13} /></button>
                        <button onClick={() => openModal("delete", c)} className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors" title="Delete"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="py-10 text-center text-gray-400 text-xs">No customers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {mode === "view" && selected && (() => {
        const s = getCustomerActivityStatus(selected.lastLoadDate);
        return (
          <Modal title={`Customer — ${selected.accountName}`} onClose={closeModal}>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Account Name",   value: selected.accountName },
                { label: "Account Number", value: selected.accountNumber },
                { label: "CCA Number",     value: selected.ccaNumber },
                { label: "Phone",          value: selected.phone || "—" },
                { label: "Location",       value: selected.location },
                { label: "Address",        value: selected.address || "—" },
                { label: "Registered",     value: selected.created_at },
                { label: "Last Load Date", value: selected.lastLoadDate || "No record" },
              ].map((f) => (
                <div key={f.label} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide" style={{ fontSize: "10px" }}>{f.label}</p>
                  <p className="text-xs font-semibold text-gray-800 mt-1">{f.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
              <div className={`w-2.5 h-2.5 rounded-full ${activityStyle[s].dot}`} />
              <span className={`text-xs font-semibold ${activityStyle[s].badge} px-2 py-0.5 rounded`}>{s}</span>
              <span className="text-xs text-gray-500">account status</span>
            </div>
          </Modal>
        );
      })()}

      {(mode === "add" || mode === "edit") && (
        <Modal title={mode === "add" ? "Add New Customer" : `Edit — ${selected?.accountName}`} onClose={closeModal}>
          {formError && <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">{formError}</div>}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Account Name *",   name: "accountName" },
              { label: "Account Number *", name: "accountNumber" },
              { label: "CCA Number *",     name: "ccaNumber" },
              { label: "Phone",            name: "phone" },
            ].map((f) => (
              <div key={f.name}>
                <label className="block text-xs text-gray-500 font-medium mb-1" style={{ fontSize: "10px" }}>{f.label}</label>
                <input
                  name={f.name}
                  value={(form as any)[f.name]}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#cc0000] focus:ring-1 focus:ring-red-100"
                />
              </div>
            ))}
            <div className="col-span-2">
              <label className="block text-xs text-gray-500 font-medium mb-1" style={{ fontSize: "10px" }}>Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="e.g. Brgy. Caloocan, Balayan, Batangas"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#cc0000] focus:ring-1 focus:ring-red-100"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-500 font-medium mb-1" style={{ fontSize: "10px" }}>Coverage Location *</label>
              <select
                name="location"
                value={form.location}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#cc0000] focus:ring-1 focus:ring-red-100"
              >
                {LOCATIONS.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={mode === "add" ? handleAdd : handleEdit}
              className="flex-1 bg-[#cc0000] hover:bg-red-700 text-white text-xs py-2.5 rounded-lg font-semibold transition-colors"
            >
              {mode === "add" ? "Save Customer" : "Update Customer"}
            </button>
            <button onClick={closeModal} className="flex-1 border border-gray-200 text-xs py-2.5 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          </div>
        </Modal>
      )}

      {mode === "delete" && selected && (
        <Modal title="Delete Customer" onClose={closeModal}>
          <p className="text-xs text-gray-600 leading-relaxed">
            Are you sure you want to delete <span className="font-semibold text-gray-900">{selected.accountName}</span> (Account No. {selected.accountNumber})?
            This will remove the record used for CCA inquiry and account lookup.
          </p>
          <div className="flex gap-2 mt-4">
            <button onClick={handleDelete} className="flex-1 bg-[#cc0000] hover:bg-red-700 text-white text-xs py-2.5 rounded-lg font-semibold transition-colors">Delete Record</button>
            <button onClick={closeModal} className="flex-1 border border-gray-200 text-xs py-2.5 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-bold text-gray-800">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"><X size={16} /></button>
        </div>
        <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}