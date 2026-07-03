import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { User, Hash, Search, X, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { useAppStore, getCustomerActivityStatus } from "../../data/store";
import { prepaidPlans } from "../../data/prepaidPlans";

const PROTO_TODAY = new Date("2026-03-22");

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-slate-900 mt-1 break-words">{value || "N/A"}</p>
    </div>
  );
}

export function UserLogin() {
  const navigate = useNavigate();
  const { customers, transactions } = useAppStore();

  const [form,        setForm]        = useState({ accountName: "", accountId: "" });
  const [errors,      setErrors]      = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading,     setLoading]     = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // ── Prepaid inquiry modal ─────────────────────────────────────────────────
  const [showInquiryModal,       setShowInquiryModal]       = useState(false);
  const [inquiryAccountNumber,   setInquiryAccountNumber]   = useState("");
  const [inquiryLoading,         setInquiryLoading]         = useState(false);
  const [inquiryError,           setInquiryError]           = useState("");
  const [inquiryResult,          setInquiryResult]          = useState<ReturnType<typeof buildPrepaidInfo> | null>(null);

  // ── CCA inquiry modal ────────────────────────────────────────────────────
  const [showCcaModal, setShowCcaModal] = useState(false);
  const [ccaLookup,    setCcaLookup]    = useState("");
  const [ccaLoading,   setCcaLoading]   = useState(false);
  const [ccaError,     setCcaError]     = useState("");
  const [ccaResult,    setCcaResult]    = useState<typeof customers[0] | null>(null);

  // ── Build live prepaid info from store ───────────────────────────────────
  function buildPrepaidInfo(acctNo: string) {
    const customer = customers.find(c => c.accountNumber === acctNo);
    if (!customer) return null;

    const latestTx = [...transactions]
      .filter(t => t.account_number === acctNo && t.status === "completed")
      .sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime())[0] ?? null;

    if (!latestTx) return { customer, latestTx: null, daysRemaining: 0, plan: null, hdChannels: 0, sdChannels: 0, activityStatus: getCustomerActivityStatus(customer.lastLoadDate) };

    const expiry = new Date(latestTx.expiry_date);
    const daysRemaining = Math.max(0, Math.ceil((expiry.getTime() - PROTO_TODAY.getTime()) / 86_400_000));
    const plan = prepaidPlans[latestTx.plan_id] ?? null;
    const hdChannels  = plan ? plan.channels.filter(c => c.name.includes("HD")).length : 0;
    const sdChannels  = plan ? plan.channels.length - hdChannels : 0;
    const activityStatus = getCustomerActivityStatus(customer.lastLoadDate);

    return { customer, latestTx, daysRemaining, plan, hdChannels, sdChannels, activityStatus };
  }

  // ── Form helpers ──────────────────────────────────────────────────────────
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.accountName.trim()) e.accountName = "Account name is required.";
    if (!form.accountId.trim())   e.accountId   = "Account number / CCA number is required.";
    return e;
  };

  // ── Login ─────────────────────────────────────────────────────────────────
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // Validate against real store customers
      const idKey = form.accountId.trim().toLowerCase().replace(/-/g, "");
      const customer = customers.find(c => {
        const numMatch  = c.accountNumber.toLowerCase() === form.accountId.trim().toLowerCase();
        const ccaMatch  = c.ccaNumber.toLowerCase().replace(/-/g, "") === idKey;
        const nameMatch = c.accountName.toLowerCase() === form.accountName.trim().toLowerCase();
        return (numMatch || ccaMatch) && nameMatch;
      });

      if (customer) {
        localStorage.setItem("userAccountName",   customer.accountName);
        localStorage.setItem("userName",          customer.accountName);  // backward compat
        localStorage.setItem("userAccountNumber", customer.accountNumber);
        localStorage.setItem("userLocation",      customer.location);
        setShowSuccess(true);
        setTimeout(() => { setShowSuccess(false); navigate("/user"); }, 800);
      } else {
        // Try looser match (account ID only, ignore name) for demo convenience
        const looseMatch = customers.find(c => {
          const idKey2 = form.accountId.trim().toLowerCase().replace(/-/g, "");
          return c.accountNumber.toLowerCase() === form.accountId.trim().toLowerCase() ||
                 c.ccaNumber.toLowerCase().replace(/-/g, "") === idKey2;
        });
        if (looseMatch) {
          setServerError(`Name mismatch. Registered name is "${looseMatch.accountName}". Please re-enter your name.`);
        } else {
          setServerError("Account not found. Please check your name and account number.");
        }
      }
    }, 800);
  };

  // ── Prepaid Inquiry ───────────────────────────────────────────────────────
  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError("");
    setInquiryResult(null);
    if (!inquiryAccountNumber.trim()) { setInquiryError("Account number is required."); return; }
    setInquiryLoading(true);
    setTimeout(() => {
      setInquiryLoading(false);
      const result = buildPrepaidInfo(inquiryAccountNumber.trim());
      if (result) setInquiryResult(result);
      else setInquiryError("Account not found. Please check your account number.");
    }, 600);
  };

  // ── CCA Inquiry ───────────────────────────────────────────────────────────
  const handleCcaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCcaError("");
    setCcaResult(null);
    if (!ccaLookup.trim()) { setCcaError("Account number or CCA number is required."); return; }
    setCcaLoading(true);
    setTimeout(() => {
      setCcaLoading(false);
      const key = ccaLookup.trim().toLowerCase().replace(/-/g, "");
      const found = customers.find(c =>
        c.accountNumber.toLowerCase() === ccaLookup.trim().toLowerCase() ||
        c.ccaNumber.toLowerCase().replace(/-/g, "") === key
      );
      if (found) setCcaResult(found);
      else setCcaError("Account not found. Please check your CCA number.");
    }, 600);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-slate-900">

      {/* Background video */}
      <div className="absolute inset-0 overflow-hidden">
        <iframe
          src="https://www.youtube.com/embed/VfZT4ZvVW8Y?autoplay=1&mute=1&loop=1&controls=0&showinfo=0&rel=0&playlist=VfZT4ZvVW8Y&modestbranding=1&iv_load_policy=3&disablekb=1"
          allow="autoplay; encrypted-media"
          allowFullScreen
          title="bg-video"
          style={{
            position: "absolute", top: "50%", left: "50%",
            transform: "translate(-50%, -50%)",
            width: "max(100vw, 177.78vh)", height: "max(100vh, 56.25vw)",
            pointerEvents: "none", border: "none",
          }}
        />
      </div>

      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#cc0000]/30 via-slate-900/40 to-slate-950/60" />

      {/* Success flash */}
      {showSuccess && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-white/90">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto text-white text-4xl mb-3">✓</div>
            <p className="text-xl font-bold text-slate-800">Login Successful!</p>
            <p className="text-slate-500 mt-1">Redirecting to your dashboard...</p>
          </div>
        </div>
      )}

      {/* ── CCA INQUIRY MODAL ── */}
      {showCcaModal && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-red-100 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 bg-slate-900 text-white">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold">CCA Inquiry</h2>
                <p className="text-sm text-slate-200 mt-1">Enter your CCA number or account number to retrieve your registered account details.</p>
              </div>
              <button onClick={() => { setShowCcaModal(false); setCcaResult(null); setCcaError(""); }} className="rounded-full bg-white/15 p-2 hover:bg-white/25 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 md:p-7 space-y-6">
              <form onSubmit={handleCcaSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 uppercase">Account Number / CCA Number</label>
                  <div className="relative mt-1">
                    <Hash className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                    <input
                      value={ccaLookup}
                      onChange={(e) => setCcaLookup(e.target.value)}
                      placeholder="Enter your account number or CCA number"
                      className="w-full border border-gray-300 bg-white rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                </div>
                <button type="submit" disabled={ccaLoading} className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-semibold shadow-md hover:scale-[1.01] transition-all disabled:opacity-60">
                  {ccaLoading ? "Checking..." : "Check CCA"}
                </button>
              </form>
              {ccaError && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{ccaError}</div>}
              {ccaResult && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoCard label="Account Name"   value={ccaResult.accountName} />
                  <InfoCard label="Account Number" value={ccaResult.accountNumber} />
                  <InfoCard label="CCA Number"     value={ccaResult.ccaNumber} />
                  <InfoCard label="Phone"          value={ccaResult.phone} />
                  <InfoCard label="Location"       value={ccaResult.location} />
                  <InfoCard label="Address"        value={ccaResult.address} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── PREPAID INQUIRY MODAL ── */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-red-100 overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 bg-gradient-to-r from-red-500 to-red-600 text-white sticky top-0 z-10">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold">Prepaid Account Inquiry</h2>
                <p className="text-sm text-red-100 mt-1">Check your current load, validity, and package details.</p>
              </div>
              <button onClick={() => { setShowInquiryModal(false); setInquiryResult(null); setInquiryError(""); }} className="rounded-full bg-white/15 p-2 hover:bg-white/25 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 md:p-7 space-y-6">
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 uppercase">Account Number</label>
                  <div className="relative mt-1">
                    <Hash className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                    <input
                      value={inquiryAccountNumber}
                      onChange={(e) => setInquiryAccountNumber(e.target.value)}
                      placeholder="Enter your account number"
                      className="w-full border border-gray-300 bg-white rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                </div>
                <button type="submit" disabled={inquiryLoading} className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl font-semibold shadow-md hover:scale-[1.01] transition-all disabled:opacity-60">
                  <Search className="w-4 h-4" />
                  {inquiryLoading ? "Checking..." : "Inquire Now"}
                </button>
              </form>
              {inquiryError && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{inquiryError}</div>}
              {inquiryResult && (() => {
                const { customer, latestTx, daysRemaining, plan, hdChannels, sdChannels, activityStatus } = inquiryResult;
                const statusColor = activityStatus === "Active" ? "text-green-600" : activityStatus === "At Risk" ? "text-amber-600" : "text-red-600";
                const StatusIcon  = activityStatus === "Active" ? CheckCircle2 : activityStatus === "At Risk" ? Clock : AlertTriangle;
                return (
                  <div className="space-y-5">
                    {/* Status banner */}
                    <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${activityStatus === "Active" ? "bg-green-50 border-green-200" : activityStatus === "At Risk" ? "bg-amber-50 border-amber-200" : "bg-red-50 border-red-200"}`}>
                      <StatusIcon size={18} className={statusColor} />
                      <div>
                        <p className={`text-sm font-bold ${statusColor}`}>{activityStatus.toUpperCase()}</p>
                        <p className="text-xs text-gray-500">{latestTx ? `${daysRemaining} day(s) remaining · Expires ${latestTx.expiry_date}` : "No subscription record found."}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoCard label="Account Number" value={customer.accountNumber} />
                      <InfoCard label="Account Name"   value={customer.accountName} />
                      <InfoCard label="Current Load"   value={latestTx?.plan_name ?? "No active load"} />
                      <InfoCard label="Load Amount"    value={latestTx ? `₱${latestTx.amount.toLocaleString()}` : "—"} />
                      <InfoCard label="Subscription Status" value={activityStatus} />
                      <InfoCard label="Days Remaining"  value={latestTx ? `${daysRemaining} day(s)` : "—"} />
                      <InfoCard label="Last Load Date"  value={latestTx ? new Date(latestTx.transaction_date).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" }) : "—"} />
                      <InfoCard label="Expiry Date"     value={latestTx ? new Date(latestTx.expiry_date).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" }) : "—"} />
                    </div>
                    {plan && (
                      <>
                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
                          <h3 className="text-lg font-bold text-slate-900">Load Benefits — {plan.name}</h3>
                          <p className="mt-2 text-sm text-slate-700 leading-relaxed">{plan.description}</p>
                          <div className="mt-4 grid grid-cols-2 gap-4">
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Channels</p>
                              <p className="text-2xl font-bold text-slate-900 mt-1">{plan.channels.length}</p>
                            </div>
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">HD Channels</p>
                              <p className="text-2xl font-bold text-slate-900 mt-1">{hdChannels}</p>
                            </div>
                          </div>
                        </div>
                        <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
                          <h3 className="text-lg font-bold text-red-700">Smart Package Note</h3>
                          <p className="mt-2 text-sm text-slate-700 leading-relaxed">{(plan as { ai_note?: string }).ai_note ?? "This plan offers great value for your viewing needs."}</p>
                        </div>
                      </>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-10 flex flex-col lg:flex-row items-center lg:items-stretch gap-10 lg:gap-16">

        {/* LEFT PANEL */}
        <div className="w-full lg:w-1/2 text-white px-4 sm:px-8 flex flex-col justify-center drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          <p className="text-sm sm:text-base uppercase tracking-[0.22em] text-red-200 font-semibold mb-3">Welcome to</p>
          <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-tight">Descallar</h1>
          <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-tight text-red-400">Satellite Services</h1>
          <p className="mt-6 max-w-xl text-base sm:text-lg text-slate-100/95 leading-relaxed">
            Your trusted partner for Cignal TV and satellite solutions in Balayan
            and nearby areas. We provide reliable installations, excellent customer
            service, and fast technical assistance for all your Cignal needs.
          </p>
          <div className="mt-8 space-y-3 text-base sm:text-lg font-medium">
            <div className="flex items-start gap-2">
              <span className="text-red-300 text-xl">📍</span>
              <span>Langgangan, Balayan, Batangas</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-red-300 text-xl">📞</span>
              <span>0975-571-8056 / 0917-511-9647</span>
            </div>
          </div>

          <div className="mt-8 grid w-full max-w-md gap-4">
            <button
              type="button"
              onClick={() => setShowInquiryModal(true)}
              className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-4 rounded-2xl font-bold text-lg sm:text-xl shadow-[0_14px_35px_rgba(239,68,68,0.35)] hover:scale-[1.01] transition-all"
            >
              Prepaid Account Inquiry
            </button>
            <button
              type="button"
              onClick={() => setShowCcaModal(true)}
              className="w-full border border-white/30 bg-slate-900/70 text-white px-6 py-4 rounded-2xl font-bold text-lg sm:text-xl shadow-[0_12px_30px_rgba(15,23,42,0.35)] hover:scale-[1.01] hover:bg-slate-900 transition-all"
            >
              CCA Inquiry
            </button>
          </div>
        </div>

        {/* LOGIN CARD */}
        <div className="w-full max-w-md lg:w-[380px] bg-white/5 backdrop-blur-xl border border-red-200/40 shadow-[0_16px_40px_rgba(15,23,42,0.45)] rounded-3xl px-8 py-10 lg:ml-auto lg:mr-4 xl:mr-10 2xl:mr-16">
          <h2 className="text-2xl md:text-3xl font-bold mb-7 text-center text-white">
            <span className="text-red-400">User</span> Login
          </h2>

          {serverError && (
            <div className="flex items-start gap-2 bg-red-900/40 border border-red-400/30 rounded-xl px-4 py-3 mb-4">
              <AlertTriangle size={14} className="text-red-300 flex-shrink-0 mt-0.5" />
              <p className="text-red-200 text-sm">{serverError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-slate-300">ACCOUNT NAME</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  name="accountName"
                  value={form.accountName}
                  onChange={handleChange}
                  autoFocus
                  placeholder="e.g. Loyd Descallar"
                  className="w-full border border-white/20 bg-white/10 text-white placeholder-white/40 rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-red-400 focus:border-red-400 focus:bg-white/20"
                />
              </div>
              {errors.accountName && <p className="text-xs text-red-400 mt-1">{errors.accountName}</p>}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300">ACCOUNT NUMBER / CCA NUMBER</label>
              <div className="relative">
                <Hash className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  name="accountId"
                  value={form.accountId}
                  onChange={handleChange}
                  placeholder="e.g. 88773322 or CCA-1001"
                  className="w-full border border-white/20 bg-white/10 text-white placeholder-white/40 rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-red-400 focus:border-red-400 focus:bg-white/20"
                />
              </div>
              {errors.accountId && <p className="text-xs text-red-400 mt-1">{errors.accountId}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-xl font-semibold shadow-md hover:scale-[1.01] hover:shadow-lg transition-all disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            <p className="text-center text-sm text-slate-300">
              Don&apos;t have an account?{" "}
              <Link to="/register" className="text-red-400 font-semibold hover:underline">Register</Link>
            </p>

            <div className="text-center mt-3">
              <button
                type="button"
                onClick={() => navigate("/admin/login")}
                className="text-blue-300 font-medium underline hover:text-blue-100 text-sm"
              >
                Switch to Admin Login
              </button>
            </div>
          </form>

          {/* Hint box */}
          <div className="mt-5 bg-white/10 border border-white/20 rounded-xl p-3">
            <p className="text-xs text-slate-300 font-semibold mb-1">Demo Credentials</p>
            <p className="text-xs text-slate-400">Name: <span className="font-mono font-semibold text-white">Loyd Descallar</span></p>
            <p className="text-xs text-slate-400">Account No: <span className="font-mono font-semibold text-white">88773322</span></p>
            <p className="text-xs text-slate-400 mt-1 opacity-70">Any customer from the store can log in with their registered name + account number.</p>
          </div>
        </div>
      </div>
    </div>
  );
}