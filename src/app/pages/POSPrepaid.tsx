import { useState } from "react";
import {
  Search, CreditCard, CheckCircle2, Tv, Zap, X,
  Banknote, TrendingUp, Wallet, User,
  AlertCircle, Clock, AlertTriangle, Receipt, Info, QrCode, Copy, Shield,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useAppStore, type Customer, PROTO_DATE, protoNowStr } from "../data/store";

// ─────────────────────────────────────────────────────────────
// ACTIVE PLANS ONLY — Load 100 & 175 are discontinued
// ─────────────────────────────────────────────────────────────
const prepaidPlans = [
  { id: "200",  plan_code: "REG200",  plan_name: "Load 200",  amount: 200,  validity_days: 30, total_channels: 78,  description: "News, entertainment, movies, educational, religious & radio channels.",         ai_note: "Best entry point for new subscribers — great channel variety for the price." },
  { id: "300",  plan_code: "REG300",  plan_name: "Load 300",  amount: 300,  validity_days: 30, total_channels: 90,  description: "Adds kids, documentary & sports channels like NBA TV on top of Load 200.",      ai_note: "Ideal for families with kids or sports fans who want NBA TV access." },
  { id: "450",  plan_code: "REG450",  plan_name: "Load 450",  amount: 450,  validity_days: 30, total_channels: 108, description: "Adds HBO, Disney Channel, Animax, Fox News, Bloomberg & Premier Football.",     ai_note: "Great for subscribers who want HBO and Disney — popular mid-tier pick." },
  { id: "500",  plan_code: "REG500",  plan_name: "Load 500",  amount: 500,  validity_days: 30, total_channels: 122, description: "Adds HD versions of HBO, Cinemax, Sony, AXN, Discovery & Fox Sports.",         ai_note: "Best for subscribers who want HD — noticeable upgrade from Load 450." },
  { id: "600",  plan_code: "REG600",  plan_name: "Load 600",  amount: 600,  validity_days: 30, total_channels: 137, description: "Adds TAP Movies HD, TAP Action Flix, History HD & Premier Sports 1 & 2.",      ai_note: "Designed for heavier viewers who want more premium content and strong HD." },
  { id: "800",  plan_code: "REG800",  plan_name: "Load 800",  amount: 800,  validity_days: 30, total_channels: 152, description: "Adds CNN International, BBC News, HD kids channels & NBA TV HD.",              ai_note: "Close to top tier — ideal for subscribers who want very wide HD selection." },
  { id: "1000", plan_code: "REG1000", plan_name: "Load 1000", amount: 1000, validity_days: 30, total_channels: 169, description: "Maximum access. BeIN Sports, NBA Premium HD, FOX Movies, Disney Channel HD & all top HD.", ai_note: "Highest-tier package — best for customers who want the ultimate experience." },
];

type Plan = typeof prepaidPlans[0];

// ─────────────────────────────────────────────────────────────
// OFFICIAL PAYMENT ACCOUNT DETAILS
// ─────────────────────────────────────────────────────────────
const PAYMENT_ACCOUNT = {
  name:   "Manuel D. Descallar",
  number: "09175119647",
  gcash: {
    label:   "GCash",
    color:   "#0066cc",
    bgColor: "#e8f4ff",
    badge:   "bg-blue-600",
    qrValue: "https://me.gcash.com/send/09175119647",
  },
  maya: {
    label:   "Maya",
    color:   "#00ab6b",
    bgColor: "#e6f9f3",
    badge:   "bg-emerald-600",
    qrValue: "https://link.maya.ph/pay/09175119647",
  },
};

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
const TODAY = new Date("2026-03-22");

function getAccountStatus(lastLoadDate: string | null) {
  if (!lastLoadDate) return { status: "no_record" as const, daysLeft: 0, expiry: null };
  const expiry   = new Date(new Date(lastLoadDate).getTime() + 30 * 86_400_000);
  const daysLeft = Math.ceil((expiry.getTime() - TODAY.getTime()) / 86_400_000);
  if (daysLeft < 0)  return { status: "expired"  as const, daysLeft, expiry: expiry.toISOString().split("T")[0] };
  if (daysLeft <= 7) return { status: "expiring" as const, daysLeft, expiry: expiry.toISOString().split("T")[0] };
  return               { status: "active"   as const, daysLeft, expiry: expiry.toISOString().split("T")[0] };
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" });
}

// ─────────────────────────────────────────────────────────────
// STEP BADGE
// ─────────────────────────────────────────────────────────────
function StepBadge({ n, state }: { n: number; state: "done" | "active" | "idle" }) {
  return (
    <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold transition-colors ${
      state === "done"   ? "bg-green-500 text-white" :
      state === "active" ? "bg-[#cc0000] text-white"  :
                           "bg-gray-200 text-gray-400"
    }`}>
      {state === "done" ? <CheckCircle2 size={13} /> : n}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// QR PAYMENT MODAL
// ─────────────────────────────────────────────────────────────
function QRPaymentModal({
  method,
  amount,
  plan,
  onClose,
  onConfirm,
}: {
  method: "GCash" | "Maya";
  amount: number;
  plan: string;
  onClose: () => void;
  onConfirm: (ref: string) => void;
}) {
  const [ref, setRef] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const cfg = method === "GCash" ? PAYMENT_ACCOUNT.gcash : PAYMENT_ACCOUNT.maya;
  const qrData = `${cfg.qrValue}?amount=${amount}&note=Cignal+${plan.replace(" ", "+")}`;

  const copyToClipboard = (value: string, label: string) => {
    navigator.clipboard.writeText(value).catch(() => {});
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const isValid = ref.trim().length >= 6;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">

        {/* Header */}
        <div className={`px-6 py-5 ${method === "GCash" ? "bg-blue-600" : "bg-emerald-600"} flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-md">
              <QrCode size={22} className={method === "GCash" ? "text-blue-600" : "text-emerald-600"} />
            </div>
            <div>
              <p className="text-white font-bold text-base">{method} Payment</p>
              <p className="text-white/70 text-xs">Scan QR or use the account details below</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white p-1 rounded-full hover:bg-white/20 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Amount Banner */}
          <div className={`rounded-2xl p-4 text-center ${method === "GCash" ? "bg-blue-50 border border-blue-200" : "bg-emerald-50 border border-emerald-200"}`}>
            <p className={`text-xs font-medium mb-1 ${method === "GCash" ? "text-blue-600" : "text-emerald-600"}`}>Total Amount to Pay</p>
            <p className={`text-4xl font-bold ${method === "GCash" ? "text-blue-700" : "text-emerald-700"}`}>
              ₱{amount.toLocaleString()}
            </p>
            <p className={`text-xs mt-1 ${method === "GCash" ? "text-blue-500" : "text-emerald-500"}`}>
              Cignal TV Prepaid — {plan}
            </p>
          </div>

          {/* QR Code */}
          <div className="flex flex-col items-center">
            <div className="bg-white border-4 border-gray-100 rounded-2xl p-4 shadow-inner">
              <QRCodeSVG
                value={qrData}
                size={180}
                bgColor="#ffffff"
                fgColor="#111111"
                level="M"
                includeMargin={false}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2">Scan with {method} app</p>
          </div>

          {/* Account Details */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Account Details</p>

            {/* Account Name */}
            <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Account Name</p>
                <p className="text-sm font-bold text-gray-800">{PAYMENT_ACCOUNT.name}</p>
              </div>
              <button
                onClick={() => copyToClipboard(PAYMENT_ACCOUNT.name, "name")}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {copied === "name" ? <CheckCircle2 size={15} className="text-green-500" /> : <Copy size={15} />}
              </button>
            </div>

            {/* Account Number */}
            <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
              <div>
                <p className="text-xs text-gray-400 mb-0.5">{method} Number</p>
                <p className="text-sm font-bold text-gray-800 tracking-widest">{PAYMENT_ACCOUNT.number}</p>
              </div>
              <button
                onClick={() => copyToClipboard(PAYMENT_ACCOUNT.number, "number")}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {copied === "number" ? <CheckCircle2 size={15} className="text-green-500" /> : <Copy size={15} />}
              </button>
            </div>
          </div>

          {/* Reference Number Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Reference Number <span className="text-red-500">*</span>
              <span className="text-gray-400 font-normal ml-1">(from subscriber's receipt)</span>
            </label>
            <input
              type="text"
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="e.g. 202603221234567"
              className={`w-full border-2 rounded-xl px-4 py-3 text-sm outline-none transition-colors font-mono ${
                ref.length > 0 && !isValid
                  ? "border-red-300 bg-red-50 focus:border-red-400"
                  : isValid
                  ? "border-green-400 bg-green-50 focus:border-green-500"
                  : "border-gray-200 focus:border-blue-400"
              }`}
            />
            {ref.length > 0 && !isValid && (
              <p className="text-xs text-red-500 mt-1">Reference number must be at least 6 characters.</p>
            )}
            {isValid && (
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <CheckCircle2 size={11} /> Reference number confirmed
              </p>
            )}
          </div>

          {/* Security notice */}
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
            <Shield size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 leading-relaxed">
              Always verify the reference number matches the subscriber's {method} receipt before confirming.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-600 text-sm py-3 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => isValid && onConfirm(ref.trim())}
              disabled={!isValid}
              className={`flex-1 text-white text-sm py-3 rounded-xl font-bold transition-colors ${
                isValid
                  ? method === "GCash"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              {isValid ? "✓ Confirm Payment" : "Enter Reference No."}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export function POSPrepaid() {
  const { customers, transactions, addTransaction, addNotification } = useAppStore();

  const [searchAcct,    setSearchAcct]    = useState("");
  const [customer,      setCustomer]      = useState<Customer | null>(null);
  const [searchError,   setSearchError]   = useState("");
  const [selectedPlan,  setSelectedPlan]  = useState<Plan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [tendered,      setTendered]      = useState("");
  const [referenceNo,   setReferenceNo]   = useState("");
  const [showQR,        setShowQR]        = useState(false);
  const [success,       setSuccess]       = useState("");
  const [txFilter,      setTxFilter]      = useState<"today" | "all">("all");

  // KPI computations
  const todayLoads = transactions.filter(h => h.transaction_date.startsWith("2026-03-22")).length;
  const totalRev   = transactions.filter(h => h.status === "completed").reduce((s, t) => s + t.amount, 0);
  const planCounts: Record<string, number> = {};
  transactions.forEach(h => { planCounts[h.plan_name] = (planCounts[h.plan_name] || 0) + 1; });
  const [topPlanName, topPlanCount] = Object.entries(planCounts).sort((a, b) => b[1] - a[1])[0] || ["—", 0];
  const payBreak = { Cash: 0, GCash: 0, Maya: 0 };
  transactions.forEach(h => { if (h.payment_method in payBreak) payBreak[h.payment_method as keyof typeof payBreak]++; });

  // Step states
  const step1State = customer ? "done" : "active";
  const step2State = !customer ? "idle" : selectedPlan ? "done" : "active";
  const step3State = !selectedPlan ? "idle" : "active";

  // Payment validation
  const tenderedNum = parseFloat(tendered) || 0;
  const changeDue   = selectedPlan ? tenderedNum - selectedPlan.amount : 0;
  const cashShort   = paymentMethod === "Cash" && !!selectedPlan && tenderedNum < selectedPlan.amount;
  const cashReady   = paymentMethod !== "Cash" || (!!selectedPlan && tenderedNum >= selectedPlan.amount);
  const eWalletReady = (paymentMethod === "GCash" || paymentMethod === "Maya") && referenceNo.trim().length >= 6;
  const canProcess  = !!customer && !!selectedPlan && (paymentMethod === "Cash" ? cashReady : eWalletReady);

  const visibleTx = txFilter === "today"
    ? transactions.filter(h => h.transaction_date.startsWith("2026-03-22"))
    : transactions;

  const handleSearch = () => {
    setSearchError(""); setCustomer(null);
    const key = searchAcct.trim();
    if (!key) { setSearchError("Enter an account number or CCA number."); return; }
    const found = customers.find(c => c.accountNumber === key || c.ccaNumber === key);
    if (!found) { setSearchError(`No customer found for "${key}".`); return; }
    setCustomer(found); setSelectedPlan(null); setTendered(""); setReferenceNo("");
  };

  const handleClear = () => {
    setCustomer(null); setSearchAcct(""); setSearchError("");
    setSelectedPlan(null); setTendered(""); setReferenceNo("");
  };

  const handleSelectPlan = (plan: Plan | null) => {
    setSelectedPlan(plan); setTendered(""); setReferenceNo("");
  };

  const handleSelectMethod = (m: string) => {
    setPaymentMethod(m); setTendered(""); setReferenceNo("");
  };

  const handleProcessLoad = () => {
    if (!customer || !selectedPlan) return;
    const realNow = new Date();
    // Use PROTO_DATE so this transaction counts in the March 2026 KPIs
    const ref = referenceNo.trim() ||
      `REF-20260322-${10042 + transactions.length}`;
    const expiry = new Date(PROTO_DATE); expiry.setDate(expiry.getDate() + 30);
    addTransaction({
      reference_no:     ref,
      account_number:   customer.accountNumber,
      account_name:     customer.accountName,
      plan_id:          selectedPlan.id,
      plan_name:        selectedPlan.plan_name,
      amount:           selectedPlan.amount,
      payment_method:   paymentMethod,
      processed_by:     "Admin John D.",
      transaction_date: protoNowStr(),
      validity_days:    30,
      expiry_date:      expiry.toISOString().split("T")[0],
      status:           "completed",
      location:         customer.location,
    });

    // Notify the subscriber that their account has been loaded
    addNotification({
      account_number: customer.accountNumber,
      message: `✅ Your Cignal account has been loaded with ${selectedPlan.plan_name} (₱${selectedPlan.amount.toLocaleString()}) via POS. Ref: ${ref}. Valid for 30 days.`,
      type:    "success",
      read:    false,
      created_at: realNow.toISOString().replace("T", " ").slice(0, 19),
    });

    setSuccess(`Load recorded! Ref: ${ref} — ₱${selectedPlan.amount.toLocaleString()} ${selectedPlan.plan_name} for ${customer.accountName}`);
    setSelectedPlan(null); setSearchAcct(""); setCustomer(null); setTendered(""); setReferenceNo("");
    setTimeout(() => setSuccess(""), 6000);
  };

  const acctStatus = customer ? getAccountStatus(customer.lastLoadDate) : null;
  const isEWallet  = paymentMethod === "GCash" || paymentMethod === "Maya";

  return (
    <div className="space-y-4">

      {/* QR Payment Modal */}
      {showQR && selectedPlan && (paymentMethod === "GCash" || paymentMethod === "Maya") && (
        <QRPaymentModal
          method={paymentMethod}
          amount={selectedPlan.amount}
          plan={selectedPlan.plan_name}
          onClose={() => setShowQR(false)}
          onConfirm={(ref) => {
            setReferenceNo(ref);
            setShowQR(false);
          }}
        />
      )}

      {/* ── PAGE HEADER */}
      <div>
        <h1 className="text-lg font-bold text-gray-800">POS / Prepaid Loading</h1>
        <p className="text-xs text-gray-500 mt-0.5">Process Cignal TV prepaid loads for subscribers across all coverage areas</p>
      </div>

      {/* ── KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0"><Zap size={17} className="text-amber-500" /></div>
          <div>
            <p className="text-xs text-gray-500">Loads Today</p>
            <p className="text-2xl font-bold text-gray-900 leading-tight">{todayLoads}</p>
            <p className="text-xs text-gray-400 mt-0.5">March 22, 2026</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0"><Banknote size={17} className="text-green-500" /></div>
          <div>
            <p className="text-xs text-gray-500">Total Revenue</p>
            <p className="text-2xl font-bold text-green-600 leading-tight">₱{totalRev.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mt-0.5">{transactions.length} transactions</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0"><TrendingUp size={17} className="text-[#cc0000]" /></div>
          <div>
            <p className="text-xs text-gray-500">Most Used Plan</p>
            <p className="text-xl font-bold text-[#cc0000] leading-tight">{topPlanName}</p>
            <p className="text-xs text-gray-400 mt-0.5">{topPlanCount} time{topPlanCount !== 1 ? "s" : ""} loaded</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0"><Wallet size={17} className="text-blue-500" /></div>
          <div>
            <p className="text-xs text-gray-500">Payment Methods</p>
            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs font-semibold">{payBreak.Cash} Cash</span>
              <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-xs font-semibold">{payBreak.GCash} GCash</span>
              <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full text-xs font-semibold">{payBreak.Maya} Maya</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── ALERTS */}
      {success && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-xs text-green-700 font-medium">
          <CheckCircle2 size={14} className="text-green-500 flex-shrink-0" />{success}
        </div>
      )}
      {searchError && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-700">
          <AlertCircle size={14} className="text-red-400 flex-shrink-0" />{searchError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-3 items-start">
        {/* LEFT — 3-Step Flow */}
        <div className="space-y-3">

          {/* Step 1 — Customer Lookup */}
          <div className={`bg-white rounded-xl shadow-sm border transition-all ${step1State === "active" ? "border-[#cc0000] ring-1 ring-red-100" : "border-gray-100"}`}>
            <div className="flex items-center gap-3 px-4 pt-4 pb-3 border-b border-gray-100">
              <StepBadge n={1} state={step1State} />
              <User size={14} className="text-[#cc0000]" />
              <span className="text-sm font-semibold text-gray-700">Customer Lookup</span>
              {customer && <button onClick={handleClear} className="ml-auto text-gray-400 hover:text-gray-600"><X size={14} /></button>}
            </div>
            <div className="p-4 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text" value={searchAcct}
                  onChange={(e) => setSearchAcct(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Account No. or CCA No."
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#cc0000] focus:ring-1 focus:ring-red-100"
                />
                <button onClick={handleSearch} className="bg-[#cc0000] hover:bg-red-700 text-white text-xs px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-1.5">
                  <Search size={12} /> Search
                </button>
              </div>
              {customer && (
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 space-y-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 size={13} className="text-green-500" />
                      <span className="text-xs font-semibold text-gray-700">Customer Found</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: "Name",        value: customer.accountName    },
                        { label: "Account No.", value: customer.accountNumber  },
                        { label: "CCA No.",     value: customer.ccaNumber      },
                        { label: "Phone",       value: customer.phone          },
                        { label: "Location",    value: customer.location,      full: false },
                        { label: "Address",     value: customer.address,       full: true },
                      ].map((f) => (
                        <div key={f.label} className={f.full ? "col-span-2" : ""}>
                          <p className="text-gray-400" style={{ fontSize: "10px" }}>{f.label}</p>
                          <p className="text-xs font-semibold text-gray-800">{f.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  {acctStatus && (
                    <div className={`rounded-lg p-3 border ${
                      acctStatus.status === "active"    ? "bg-green-50 border-green-200"  :
                      acctStatus.status === "expiring"  ? "bg-amber-50 border-amber-200"  :
                      acctStatus.status === "expired"   ? "bg-red-50 border-red-200"      :
                                                          "bg-gray-100 border-gray-200"
                    }`}>
                      <div className="flex items-center gap-2 mb-1">
                        {acctStatus.status === "active"    && <CheckCircle2 size={13} className="text-green-600" />}
                        {acctStatus.status === "expiring"  && <Clock size={13} className="text-amber-600" />}
                        {acctStatus.status === "expired"   && <AlertTriangle size={13} className="text-red-600" />}
                        {acctStatus.status === "no_record" && <Info size={13} className="text-gray-500" />}
                        <span className={`text-xs font-bold ${
                          acctStatus.status === "active" ? "text-green-700" : acctStatus.status === "expiring" ? "text-amber-700" : acctStatus.status === "expired" ? "text-red-700" : "text-gray-600"
                        }`}>
                          {acctStatus.status === "active"    && "ACTIVE SUBSCRIPTION"}
                          {acctStatus.status === "expiring"  && `EXPIRING SOON — ${acctStatus.daysLeft} day${acctStatus.daysLeft !== 1 ? "s" : ""} left!`}
                          {acctStatus.status === "expired"   && "SUBSCRIPTION EXPIRED"}
                          {acctStatus.status === "no_record" && "NO SUBSCRIPTION RECORD"}
                        </span>
                      </div>
                      {customer.lastLoadDate && acctStatus.expiry && (
                        <div className="space-y-0.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-500">Last Load</span>
                            <span className="font-semibold text-gray-700">{customer.lastLoadDate}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-500">{acctStatus.status === "expired" ? "Expired On" : "Expires On"}</span>
                            <span className="font-semibold text-gray-700">{formatDate(acctStatus.expiry)}</span>
                          </div>
                          {acctStatus.status === "active" && (
                            <div className="flex justify-between text-xs">
                              <span className="text-green-600">Days Remaining</span>
                              <span className="font-semibold text-green-700">{acctStatus.daysLeft} days</span>
                            </div>
                          )}
                          {acctStatus.status === "expiring" && <p className="text-xs text-amber-600 mt-1 font-medium">⚡ Suggest upselling to a higher plan before expiry.</p>}
                          {acctStatus.status === "expired"  && <p className="text-xs text-red-600 mt-1 font-medium">⚡ Subscriber needs a new load to restore service.</p>}
                        </div>
                      )}
                      {acctStatus.status === "no_record" && <p className="text-xs text-gray-500 mt-0.5">No prior load transactions found.</p>}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Step 2 — Select Plan */}
          <div className={`bg-white rounded-xl shadow-sm border transition-all ${
            step2State === "active" ? "border-[#cc0000] ring-1 ring-red-100" :
            step2State === "done"   ? "border-gray-200" :
                                     "border-gray-100 opacity-60"
          }`}>
            <div className="flex items-center gap-3 px-4 pt-3 pb-2.5 border-b border-gray-100">
              <StepBadge n={2} state={step2State} />
              <Tv size={14} className="text-[#cc0000]" />
              <span className="text-sm font-semibold text-gray-700">Select Prepaid Plan</span>
              {step2State === "idle" && <span className="ml-auto text-xs text-gray-400">Complete Step 1 first</span>}
            </div>
            <div className="p-4">
              <div className="grid grid-cols-2 gap-2">
                {prepaidPlans.map((plan) => {
                  const isSelected = selectedPlan?.id === plan.id;
                  return (
                    <button key={plan.id} onClick={() => handleSelectPlan(isSelected ? null : plan)}
                      className={`text-left rounded-xl p-3 border transition-all group ${isSelected ? "border-[#cc0000] bg-red-50 ring-1 ring-red-200" : "border-gray-200 hover:border-red-300 hover:bg-red-50/30"}`}>
                      <div className="flex items-start justify-between mb-1.5">
                        <div>
                          <p className="text-xs text-gray-400 font-mono">{plan.plan_code}</p>
                          <p className={`text-xl font-bold leading-tight ${isSelected ? "text-[#cc0000]" : "text-gray-800"}`}>₱{plan.amount.toLocaleString()}</p>
                          <p className="text-xs font-semibold text-gray-600 mt-0.5">{plan.plan_name}</p>
                        </div>
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${isSelected ? "bg-[#cc0000]" : "bg-gray-100 group-hover:bg-red-50"}`}>
                          {isSelected ? <CheckCircle2 size={13} className="text-white" /> : <Tv size={13} className="text-gray-500 group-hover:text-[#cc0000]" />}
                        </div>
                      </div>
                      <p className="text-gray-500 leading-relaxed mb-2" style={{ fontSize: "10px" }}>{plan.description}</p>
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${isSelected ? "bg-red-100 text-[#cc0000]" : "bg-blue-50 text-blue-600"}`}>{plan.total_channels} ch.</span>
                        <span className="text-xs text-gray-400">{plan.validity_days}d</span>
                      </div>
                      {isSelected && <p className="text-xs text-[#cc0000] mt-2 italic leading-snug" style={{ fontSize: "10px" }}>💡 {plan.ai_note}</p>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step 3 — Payment */}
          <div className={`bg-white rounded-xl shadow-sm border transition-all ${step3State === "active" ? "border-[#cc0000] ring-1 ring-red-100" : "border-gray-100 opacity-50 pointer-events-none"}`}>
            <div className="flex items-center gap-3 px-4 pt-4 pb-3 border-b border-gray-100">
              <StepBadge n={3} state={step3State} />
              <CreditCard size={14} className="text-[#cc0000]" />
              <span className="text-sm font-semibold text-gray-700">Payment & Confirm</span>
              {step3State === "idle" && <span className="ml-auto text-xs text-gray-400">Complete Step 2 first</span>}
            </div>
            <div className="p-4 space-y-3">
              {selectedPlan && (
                <div className="bg-red-50 border border-red-100 rounded-xl p-3">
                  <p className="text-xs text-gray-500 mb-1">Selected Plan</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-800">{selectedPlan.plan_name}</span>
                    <span className="text-xl font-bold text-[#cc0000]">₱{selectedPlan.amount.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{selectedPlan.total_channels} channels · {selectedPlan.validity_days} days validity</p>
                </div>
              )}

              {/* Payment Method */}
              <div>
                <label className="block text-xs text-gray-500 font-medium mb-1.5">Payment Method</label>
                <div className="flex gap-2">
                  {[
                    { key: "Cash",  color: "hover:border-gray-400", selected: "border-[#cc0000] bg-red-50 text-[#cc0000]" },
                    { key: "GCash", color: "hover:border-blue-400",    selected: "border-blue-500 bg-blue-50 text-blue-600" },
                    { key: "Maya",  color: "hover:border-emerald-400",  selected: "border-emerald-500 bg-emerald-50 text-emerald-600" },
                  ].map((m) => (
                    <button
                      key={m.key}
                      onClick={() => handleSelectMethod(m.key)}
                      className={`flex-1 py-2.5 rounded-lg border-2 text-xs font-bold transition-colors ${paymentMethod === m.key ? m.selected : `border-gray-200 text-gray-600 ${m.color}`}`}
                    >
                      {m.key}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cash: Amount Tendered */}
              {paymentMethod === "Cash" && selectedPlan && (
                <div>
                  <label className="block text-xs text-gray-500 font-medium mb-1.5">Amount Tendered</label>
                  <input
                    type="number" value={tendered}
                    onChange={(e) => setTendered(e.target.value)}
                    placeholder={`Min. ₱${selectedPlan.amount}`}
                    className={`w-full border rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 transition-colors ${cashShort ? "border-red-300 bg-red-50 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-[#cc0000] focus:ring-red-100"}`}
                  />
                  {tendered && (
                    <div className={`mt-2 px-3 py-2 rounded-lg text-xs font-medium ${cashShort ? "bg-red-50 text-red-600 border border-red-100" : "bg-green-50 text-green-700 border border-green-100"}`}>
                      {cashShort ? `⚠ Short by ₱${(selectedPlan.amount - tenderedNum).toLocaleString()}` : `✓ Change: ₱${changeDue.toLocaleString()}`}
                    </div>
                  )}
                </div>
              )}

              {/* GCash / Maya: QR Button + Reference Number */}
              {isEWallet && selectedPlan && (
                <div className="space-y-3">
                  {/* QR Scan Button */}
                  <button
                    onClick={() => setShowQR(true)}
                    className={`w-full py-3 rounded-xl border-2 text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                      paymentMethod === "GCash"
                        ? "border-blue-500 text-blue-600 bg-blue-50 hover:bg-blue-100"
                        : "border-emerald-500 text-emerald-600 bg-emerald-50 hover:bg-emerald-100"
                    }`}
                  >
                    <QrCode size={16} />
                    Show {paymentMethod} QR Code & Payment Details
                  </button>

                  {/* Reference number display if already confirmed via QR modal */}
                  {referenceNo ? (
                    <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                      <div>
                        <p className="text-xs text-green-600 font-medium">Reference Number Confirmed</p>
                        <p className="text-sm font-bold text-gray-800 font-mono mt-0.5">{referenceNo}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={18} className="text-green-500" />
                        <button
                          onClick={() => setReferenceNo("")}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
                      <Info size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-700">
                        Open the QR modal to enter the reference number from the subscriber's receipt.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Process Button */}
              <button
                onClick={handleProcessLoad}
                disabled={!canProcess}
                className={`w-full py-3 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 ${canProcess ? "bg-[#cc0000] hover:bg-red-700 text-white" : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}>
                <Receipt size={15} />
                Process Load Transaction
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT — Recent History */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700">Recent Transactions</h3>
            <div className="flex gap-1.5">
              {([["today", "Today"], ["all", "All"]] as const).map(([v, l]) => (
                <button key={v} onClick={() => setTxFilter(v)}
                  className={`text-xs px-2.5 py-1 rounded-md transition-colors ${txFilter === v ? "bg-[#cc0000] text-white" : "bg-gray-100 text-gray-600"}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: "520px" }}>
            {visibleTx.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <Receipt size={24} className="mb-2 opacity-30" />
                <p className="text-xs">No transactions yet.</p>
              </div>
            ) : visibleTx.slice(0, 25).map((t) => (
              <div key={t.id} className="px-4 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{t.account_name}</p>
                    <p className="text-gray-400 font-mono truncate" style={{ fontSize: "10px" }}>{t.reference_no}</p>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded text-xs font-medium">{t.plan_name}</span>
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                        t.payment_method === "GCash" ? "bg-blue-50 text-blue-600" :
                        t.payment_method === "Maya"  ? "bg-emerald-50 text-emerald-600" :
                        "bg-gray-100 text-gray-600"
                      }`}>{t.payment_method}</span>
                      <span className="text-gray-300">·</span>
                      <span className="text-gray-400 text-xs">{t.location}</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900">₱{t.amount.toLocaleString()}</p>
                    <p className="text-gray-400" style={{ fontSize: "10px" }}>{t.transaction_date.split(" ")[0]}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}