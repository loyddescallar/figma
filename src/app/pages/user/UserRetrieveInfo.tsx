import { useState } from "react";
import {
  Search, FileSearch, User, Phone, MapPin, CreditCard,
  Tv, History, Wrench, Ticket, CheckCircle2, Clock,
  AlertTriangle, Copy, ChevronDown, ChevronUp, Smartphone,
  ReceiptText, Calendar, UserCheck,
} from "lucide-react";
import { useAppStore, type Customer } from "../../data/store";

const TODAY = new Date("2026-03-22");

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" });
}

// ─── Main Component ──────────────────────────────────────────────────────────
export function UserRetrieveInfo() {
  const { customers, transactions, techRequests, tickets, loadRequests } = useAppStore();

  const [lookup,        setLookup]        = useState("");
  const [foundCustomer, setFoundCustomer] = useState<Customer | null>(null);
  const [error,         setError]         = useState("");
  const [loading,       setLoading]       = useState(false);
  const [copied,        setCopied]        = useState(false);
  const [showLoad,      setShowLoad]      = useState(false);
  const [showTech,      setShowTech]      = useState(false);
  const [showRequests,  setShowRequests]  = useState(false);
  const [showTickets,   setShowTickets]   = useState(false);

  // ── Lookup against the real store ──────────────────────────────────────────
  const handleRetrieve = () => {
    setError(""); setFoundCustomer(null);
    if (!lookup.trim()) { setError("Please enter your account number or CCA number."); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const key = lookup.trim();
      const found = customers.find(
        (c) =>
          c.accountNumber.toLowerCase() === key.toLowerCase() ||
          c.ccaNumber.toLowerCase() === key.toLowerCase() ||
          c.ccaNumber.replace(/-/g, "").toLowerCase() === key.replace(/-/g, "").toLowerCase()
      );
      if (found) setFoundCustomer(found);
      else setError(`No customer found for "${key}". Please check your account or CCA number.`);
    }, 800);
  };

  // ── Derive display data from the store ─────────────────────────────────────
  const myTransactions = foundCustomer
    ? [...transactions]
        .filter((t) => t.account_number === foundCustomer.accountNumber)
        .sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime())
    : [];

  const latestTx = myTransactions[0] ?? null;
  const daysLeft = latestTx
    ? Math.ceil((new Date(latestTx.expiry_date).getTime() - TODAY.getTime()) / 86_400_000)
    : -1;

  const statusDot =
    !latestTx     ? "no_record" :
    daysLeft <= 0 ? "expired"   :
    daysLeft <= 7 ? "expiring"  : "active";

  const loadHistory = myTransactions.slice(0, 5).map((t) => ({
    date:   t.transaction_date.split(" ")[0],
    plan:   t.plan_name,
    amount: t.amount,
    method: t.payment_method,
    ref:    t.reference_no,
  }));

  const myTechRequests = foundCustomer
    ? [...techRequests]
        .filter((r) => r.accountNumber === foundCustomer.accountNumber)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    : [];

  const myTickets = foundCustomer
    ? [...tickets]
        .filter((t) => t.accountNumber === foundCustomer.accountNumber)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    : [];

  const myLoadRequests = foundCustomer
    ? loadRequests.filter((r) => r.account_number === foundCustomer.accountNumber)
    : [];

  const lastTicket = myTickets[0];

  // ── Subscription status label ───────────────────────────────────────────────
  const subStatusLabel =
    statusDot === "active"    ? "ACTIVE"   :
    statusDot === "expiring"  ? `EXPIRING SOON — ${daysLeft} days left` :
    statusDot === "expired"   ? "EXPIRED"  : "NO SUBSCRIPTION RECORD";

  const copyInfo = () => {
    if (!foundCustomer) return;
    navigator.clipboard.writeText(
      `Account Name: ${foundCustomer.accountName}\nAccount No.: ${foundCustomer.accountNumber}\nCCA No.: ${foundCustomer.ccaNumber}\nPhone: ${foundCustomer.phone}\nAddress: ${foundCustomer.address}\nInstalled: ${foundCustomer.created_at}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-white pb-16">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">

        {/* ── Header ── */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <FileSearch size={20} className="text-[#cc0000]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customer Information Retrieval</h1>
            <p className="text-sm text-slate-500">Search your account using your Account Number or CCA Number.</p>
          </div>
        </div>

        {/* ── Search Box ── */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-3">
          <label className="text-sm font-semibold text-gray-700">Account Number or CCA Number</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={lookup}
                onChange={(e) => setLookup(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRetrieve()}
                placeholder="e.g. 88773322 or CCA-1001"
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none focus:border-[#cc0000] focus:ring-1 focus:ring-red-100"
              />
            </div>
            <button
              onClick={handleRetrieve}
              disabled={loading}
              className="bg-[#cc0000] hover:bg-red-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-60"
            >
              {loading ? "Searching..." : "Retrieve"}
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
              <AlertTriangle size={14} className="flex-shrink-0" /> {error}
            </div>
          )}
        </div>

        {/* ── Loading spinner ── */}
        {loading && (
          <div className="flex flex-col items-center py-10 gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#cc0000]" />
            <p className="text-sm text-gray-400">Retrieving customer information...</p>
          </div>
        )}

        {/* ── Results ── */}
        {foundCustomer && !loading && (
          <div className="space-y-4">

            {/* ── 1. Credentials ── */}
            <Section icon={User} title="Account Credentials" color="bg-blue-50 text-blue-600">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 flex-1">
                  {[
                    { label: "Account Name",    value: foundCustomer.accountName     },
                    { label: "Account No.",     value: foundCustomer.accountNumber   },
                    { label: "CCA Number",      value: foundCustomer.ccaNumber       },
                    { label: "Phone",           value: foundCustomer.phone           },
                    { label: "Location",        value: foundCustomer.location        },
                    { label: "Address",         value: foundCustomer.address, wide: true },
                  ].map((f) => (
                    <div key={f.label} className={f.wide ? "col-span-2 sm:col-span-3" : ""}>
                      <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">{f.label}</p>
                      <p className="text-sm font-semibold text-gray-800 mt-0.5">{f.value}</p>
                    </div>
                  ))}
                </div>
                <button
                  onClick={copyInfo}
                  className="flex items-center gap-1.5 border border-gray-200 text-gray-600 hover:border-[#cc0000] hover:text-[#cc0000] px-4 py-2 rounded-xl text-xs font-semibold transition flex-shrink-0"
                >
                  <Copy size={12} />
                  {copied ? "Copied!" : "Copy Info"}
                </button>
              </div>
            </Section>

            {/* ── 2. Account Status ── */}
            <Section icon={UserCheck} title="Account Status" color="bg-green-50 text-green-600">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <InfoTile label="Activity Status"    value={daysLeft > 0 ? "Active" : daysLeft === -1 ? "Inactive" : "Inactive"}
                  valueClass={daysLeft > 0 ? "text-green-600" : "text-red-600"} />
                <InfoTile label="Member Since"       value={fmtDate(foundCustomer.created_at)} />
                <InfoTile label="Coverage Area"      value={foundCustomer.location} />
                <InfoTile label="Account Type"       value="Prepaid Subscriber" />
              </div>
            </Section>

            {/* ── 3. Current Load / Subscription ── */}
            <Section icon={Tv} title="Current Load / Subscription" color="bg-purple-50 text-purple-600">
              <div className={`rounded-xl border p-4 mb-3 ${
                statusDot === "active"    ? "bg-green-50 border-green-200"  :
                statusDot === "expiring"  ? "bg-amber-50 border-amber-200"  :
                statusDot === "expired"   ? "bg-red-50 border-red-200"      :
                                            "bg-gray-50 border-gray-200"
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  {statusDot === "active"    && <CheckCircle2 size={14} className="text-green-600" />}
                  {statusDot === "expiring"  && <Clock size={14} className="text-amber-600" />}
                  {statusDot === "expired"   && <AlertTriangle size={14} className="text-red-600" />}
                  {statusDot === "no_record" && <AlertTriangle size={14} className="text-gray-400" />}
                  <span className={`text-xs font-bold ${
                    statusDot === "active"   ? "text-green-700" :
                    statusDot === "expiring" ? "text-amber-700" :
                    statusDot === "expired"  ? "text-red-700"   : "text-gray-500"
                  }`}>
                    {subStatusLabel}
                  </span>
                </div>
                {latestTx ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <InfoTile label="Current Plan"   value={latestTx.plan_name} />
                    <InfoTile label="Amount"         value={`₱${latestTx.amount.toLocaleString()}`} />
                    <InfoTile label="Expires On"     value={fmtDate(latestTx.expiry_date)} />
                    <InfoTile label="Days Remaining" value={daysLeft <= 0 ? "Expired" : `${daysLeft} days`}
                      valueClass={daysLeft <= 0 ? "text-red-600" : daysLeft <= 7 ? "text-amber-600" : "text-green-600"} />
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">No subscription records found. Please contact our office to load your account.</p>
                )}
              </div>
            </Section>

            {/* ── 4. Load History ── */}
            <Section icon={History} title={`Load History (${loadHistory.length} records from store)`} color="bg-amber-50 text-amber-600"
              expandable onToggle={() => setShowLoad((p) => !p)} expanded={showLoad}>
              {showLoad && (
                loadHistory.length === 0 ? (
                  <p className="text-xs text-gray-400">No load transactions found for this account.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-gray-100">
                          {["Date", "Plan", "Amount", "Payment Method", "Reference No."].map((h) => (
                            <th key={h} className="text-left text-gray-400 font-semibold py-2 pr-4">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {loadHistory.map((tx, i) => (
                          <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                            <td className="py-2.5 pr-4 text-gray-600">{fmtDate(tx.date)}</td>
                            <td className="py-2.5 pr-4">
                              <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-semibold">{tx.plan}</span>
                            </td>
                            <td className="py-2.5 pr-4 font-bold text-[#cc0000]">₱{tx.amount.toLocaleString()}</td>
                            <td className="py-2.5 pr-4">
                              <span className={`px-2 py-0.5 rounded-full font-semibold ${
                                tx.method === "GCash" ? "bg-blue-50 text-blue-600"   :
                                tx.method === "Maya"  ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-600"
                              }`}>{tx.method}</span>
                            </td>
                            <td className="py-2.5 font-mono text-gray-500">{tx.ref}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}
            </Section>

            {/* ── 4b. Remote Load Request History ── */}
            <Section icon={Smartphone} title={`Remote Load Requests (${myLoadRequests.length})`} color="bg-red-50 text-[#cc0000]"
              expandable onToggle={() => setShowRequests((p) => !p)} expanded={showRequests}>
              {showRequests && (
                myLoadRequests.length === 0 ? (
                  <p className="text-xs text-gray-400">No remote load requests found for this account.</p>
                ) : (
                  <div className="space-y-2">
                    {myLoadRequests.map((req) => {
                      const statusColor =
                        req.status === "Completed"    ? "bg-green-100 text-green-700"  :
                        req.status === "Rejected"     ? "bg-red-100 text-red-700"      :
                        req.status === "Under Review" ? "bg-amber-100 text-amber-700"  :
                        req.status === "Attending"    ? "bg-purple-100 text-purple-700" :
                                                        "bg-blue-100 text-blue-700";
                      return (
                        <div key={req.id} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Tv size={13} className="text-[#cc0000]" />
                              <span className="text-xs font-bold text-gray-800">{req.plan_name}</span>
                              <span className="text-xs font-bold text-[#cc0000]">₱{req.amount.toLocaleString()}</span>
                            </div>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${statusColor}`}>{req.status}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-gray-500">
                            <span><span className="font-semibold text-gray-600">Method:</span> {req.payment_method}</span>
                            <span><span className="font-semibold text-gray-600">Ref:</span> <span className="font-mono">{req.reference_no}</span></span>
                            <span><span className="font-semibold text-gray-600">Submitted:</span> {req.created_at.split(" ")[0]}</span>
                            {req.diagnostic_result && <span><span className="font-semibold text-gray-600">Issue:</span> {req.diagnostic_result}</span>}
                          </div>
                          {req.receipt_photo && (
                            <div className="flex items-center gap-1.5">
                              <ReceiptText size={11} className="text-gray-400" />
                              <span className="text-[10px] text-gray-400">Receipt submitted</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
              )}
            </Section>

            {/* ── 5. Technician / Repair History ── */}
            <Section icon={Wrench} title={`Technician / Repair History (${myTechRequests.length} records)`} color="bg-red-50 text-red-600"
              expandable onToggle={() => setShowTech((p) => !p)} expanded={showTech}>
              {showTech && (
                myTechRequests.length === 0 ? (
                  <p className="text-xs text-gray-400">No technician requests recorded for this account.</p>
                ) : (
                  <div className="space-y-2">
                    {myTechRequests.map((r) => (
                      <div key={r.id} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-gray-800 flex-1">{r.issueDescription}</p>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${
                            r.status === "Completed"    ? "bg-green-100 text-green-700"  :
                            r.status === "Attending"    ? "bg-blue-100 text-blue-700"    :
                            r.status === "Under Review" ? "bg-amber-100 text-amber-700"  :
                            r.status === "Cancelled"    ? "bg-gray-100 text-gray-500"    :
                                                          "bg-red-100 text-red-700"
                          }`}>{r.status}</span>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] text-gray-400">
                          <span className="flex items-center gap-1"><Calendar size={9} /> {r.created_at.split(" ")[0]}</span>
                          {r.scheduledDate && <span>📅 Scheduled: {r.scheduledDate}</span>}
                          {r.assignedTech  && <span>👤 {r.assignedTech}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}
            </Section>

            {/* ── 6. Support Tickets Summary ── */}
            <Section icon={Ticket} title={`Support Tickets (${myTickets.length} total)`} color="bg-slate-100 text-slate-600"
              expandable onToggle={() => setShowTickets((p) => !p)} expanded={showTickets}>
              {showTickets && (
                myTickets.length === 0 ? (
                  <p className="text-xs text-gray-400">No support tickets found for this account.</p>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <InfoTile label="Total Tickets Filed" value={myTickets.length.toString()} />
                      <InfoTile label="Last Ticket Status"  value={lastTicket?.status ?? "None"}
                        valueClass={
                          lastTicket?.status === "Completed"    ? "text-green-600" :
                          lastTicket?.status === "Attending"    ? "text-blue-600"  :
                          lastTicket?.status === "Under Review" ? "text-amber-600" : "text-red-600"
                        } />
                    </div>
                    <div className="space-y-2">
                      {myTickets.slice(0, 5).map((t) => (
                        <div key={t.id} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-gray-800">#{t.id} — {t.subject}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">{t.category} · {t.created_at.split(" ")[0]}</p>
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${
                            t.status === "Completed"    ? "bg-green-100 text-green-700"  :
                            t.status === "Attending"    ? "bg-blue-100 text-blue-700"    :
                            t.status === "Under Review" ? "bg-amber-100 text-amber-700"  :
                                                          "bg-red-100 text-red-700"
                          }`}>{t.status}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )
              )}
            </Section>

          </div>
        )}
      </main>
    </div>
  );
}

// ─── Section wrapper ─────────────────────────────────────────────────────────
function Section({ icon: Icon, title, color, children, expandable, onToggle, expanded }: {
  icon: React.ElementType; title: string; color: string;
  children?: React.ReactNode; expandable?: boolean; onToggle?: () => void; expanded?: boolean;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={expandable ? onToggle : undefined}
        className={`w-full flex items-center justify-between px-5 py-4 border-b border-gray-100 ${expandable ? "cursor-pointer hover:bg-gray-50 transition" : "cursor-default"}`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${color}`}>
            <Icon size={14} />
          </div>
          <span className="text-sm font-bold text-gray-800">{title}</span>
        </div>
        {expandable && (
          expanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />
        )}
      </button>
      {(!expandable || expanded) && children && (
        <div className="px-5 py-4">{children}</div>
      )}
    </div>
  );
}

// ─── Info Tile ───────────────────────────────────────────────────────────────
function InfoTile({ label, value, valueClass = "text-gray-800" }: {
  label: string; value: string; valueClass?: string;
}) {
  return (
    <div className="bg-gray-50 rounded-xl border border-gray-100 px-3 py-2.5">
      <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">{label}</p>
      <p className={`text-sm font-bold mt-0.5 ${valueClass}`}>{value}</p>
    </div>
  );
}
