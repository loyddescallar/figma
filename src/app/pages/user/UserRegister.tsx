import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import {
  User, Hash, Phone, MapPin, Lock, Eye, EyeOff,
  CheckCircle2, XCircle, AlertTriangle, Satellite,
  BrainCircuit, ChevronDown,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────
// KNOWN BALAYAN BARANGAYS — used for address smart validation
// ─────────────────────────────────────────────────────────────
const BALAYAN_BARANGAYS = [
  "Brgy. Caloocan", "Brgy. Tanggoy", "Brgy. Pook", "Brgy. Sampaga",
  "Brgy. Palikpikan", "Brgy. Canda", "Brgy. Mabini", "Brgy. Bagong Tubig",
  "Brgy. Lucban", "Brgy. Maligaya", "Brgy. San Juan", "Brgy. Poblacion",
  "Brgy. Langgangan", "Brgy. Caloocan Norte", "Brgy. Caloocan Sur",
  "Brgy. San Piro", "Brgy. Sta. Clara", "Brgy. Tuy", "Brgy. Bolabon",
  "Brgy. Quilitisan", "Brgy. Gimalas", "Brgy. Durungao", "Brgy. Camaya",
  "Brgy. Iba", "Brgy. Lumbangan", "Brgy. Putol", "Brgy. Matoco",
  "Brgy. Patugo", "Brgy. Papaya", "Brgy. Talisay", "Brgy. Encanto",
];

// ─────────────────────────────────────────────────────────────
// ALREADY REGISTERED ACCOUNT NUMBERS (mock DB)
// ─────────────────────────────────────────────────────────────
const REGISTERED_ACCOUNTS = new Set([
  "88773322", "10000011", "88001103", "88001104", "88001105",
  "88001106", "88001107", "88001108", "88001109", "88001110",
  "88001111", "88001112", "88001113", "88001114", "88001115",
]);

// ─────────────────────────────────────────────────────────────
// KEYBOARD PATTERN SEEDS — for gibberish detection
// ─────────────────────────────────────────────────────────────
const KEYBOARD_PATTERNS = [
  "qwerty","qwert","asdfg","asdf","zxcvb","zxcv","qazws",
  "wsxed","edcrf","rfvtg","tgbhy","yhnuj","ujmik","ikolp",
  "aaaaa","bbbbb","ccccc","ddddd","fffff","xxxxx","zzzzz",
  "abcde","bcdef","cdefg","mnopq","uvwxy","12345","11111",
];

// ─────────────────────────────────────────────────────────────
// AI SMART VALIDATION FUNCTIONS
// ─────────────────────────────────────────────────────────────

/** Detect gibberish/random text in a word */
function isGibberish(word: string): boolean {
  const w = word.toLowerCase();
  // Too short
  if (w.length < 2) return true;
  // Keyboard pattern match
  if (KEYBOARD_PATTERNS.some((p) => w.includes(p))) return true;
  // No vowels at all in a word of 4+ letters
  const vowels = (w.match(/[aeiou]/g) || []).length;
  if (w.length >= 4 && vowels === 0) return true;
  // Vowel ratio too low (< 10% for 6+ char words)
  if (w.length >= 6 && vowels / w.length < 0.1) return true;
  // Same character repeated 3+ times in a row
  if (/(.)\1{2,}/.test(w)) return true;
  // More than 4 consecutive consonants
  if (/[^aeiou]{5,}/i.test(w)) return true;
  return false;
}

/** Validate full name field */
function validateName(value: string): { ok: boolean; warning: boolean; msg: string } {
  const trimmed = value.trim();
  if (!trimmed) return { ok: false, warning: false, msg: "Full name is required." };
  // No digits or special characters
  if (/[0-9@#$%^&*()_+=\[\]{};:'",<>?\\|`~]/.test(trimmed))
    return { ok: false, warning: false, msg: "Name must not contain numbers or special characters." };
  const words = trimmed.split(/\s+/).filter(Boolean);
  // At least 2 words (first + last)
  if (words.length < 2)
    return { ok: false, warning: false, msg: "Please enter your full name (first and last name)." };
  // Each word at least 2 chars
  if (words.some((w) => w.length < 2))
    return { ok: false, warning: false, msg: "Each part of your name must be at least 2 characters." };
  // Gibberish check on each word
  const gibberishWord = words.find((w) => isGibberish(w));
  if (gibberishWord)
    return { ok: false, warning: true, msg: `"${gibberishWord}" doesn't look like a real name. Please enter your actual full name.` };
  return { ok: true, warning: false, msg: "Name looks valid." };
}

/** Validate account number — must be 8 digits, not all same, not sequential */
function validateAccountNumber(value: string): { ok: boolean; warning: boolean; msg: string } {
  const v = value.trim();
  if (!v) return { ok: false, warning: false, msg: "Account number is required." };
  if (!/^\d{8}$/.test(v))
    return { ok: false, warning: false, msg: "Account number must be exactly 8 digits (e.g. 88001116)." };
  if (/^(\d)\1{7}$/.test(v))
    return { ok: false, warning: true, msg: "Account number cannot be all the same digit." };
  if (v === "12345678" || v === "87654321")
    return { ok: false, warning: true, msg: "Sequential numbers are not valid account numbers." };
  if (REGISTERED_ACCOUNTS.has(v))
    return { ok: false, warning: false, msg: "This account number is already registered. Please contact the admin." };
  return { ok: true, warning: false, msg: "Account number format looks valid." };
}

/** Validate Philippine mobile number */
function validatePhone(value: string): { ok: boolean; warning: boolean; msg: string } {
  const v = value.trim().replace(/\s/g, "");
  if (!v) return { ok: false, warning: false, msg: "Phone number is required." };
  // Must start with 09 (11 digits) or +639 (13 chars)
  const phMobile = /^(09\d{9}|\+639\d{9})$/;
  if (!phMobile.test(v))
    return { ok: false, warning: false, msg: "Enter a valid PH mobile number (e.g. 09XXXXXXXXX or +639XXXXXXXXX)." };
  // All same digits
  if (/^0(.)\1{9}$/.test(v))
    return { ok: false, warning: true, msg: "This doesn't look like a real phone number." };
  return { ok: true, warning: false, msg: "Valid Philippine mobile number." };
}

/** Validate address — must be a known Balayan barangay */
function validateAddress(value: string): { ok: boolean; warning: boolean; msg: string } {
  const v = value.trim();
  if (!v) return { ok: false, warning: false, msg: "Address / barangay is required." };
  const isKnown = BALAYAN_BARANGAYS.some(
    (b) => v.toLowerCase().includes(b.toLowerCase().replace("brgy. ", ""))
  );
  if (!isKnown)
    return { ok: false, warning: true, msg: "Select a barangay from the list. This system covers Balayan, Batangas only." };
  if (!v.toLowerCase().includes("balayan") && !v.toLowerCase().includes("batangas"))
    return { ok: true, warning: true, msg: "Tip: Include 'Balayan, Batangas' in your address for completeness." };
  return { ok: true, warning: false, msg: "Address verified — covered barangay." };
}

/** Validate password */
function validatePassword(value: string): { ok: boolean; warning: boolean; msg: string; strength: number } {
  if (!value) return { ok: false, warning: false, msg: "Password is required.", strength: 0 };
  if (value.length < 8) return { ok: false, warning: false, msg: "Password must be at least 8 characters.", strength: 1 };
  const hasUpper  = /[A-Z]/.test(value);
  const hasLower  = /[a-z]/.test(value);
  const hasNumber = /\d/.test(value);
  const hasSymbol = /[^A-Za-z0-9]/.test(value);
  const score = [hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;
  if (!hasLower || !hasNumber)
    return { ok: false, warning: false, msg: "Password must contain at least one letter and one number.", strength: score };
  if (score === 2) return { ok: true, warning: true,  msg: "Weak — add uppercase letters or symbols to strengthen it.", strength: score };
  if (score === 3) return { ok: true, warning: false, msg: "Good password strength.", strength: score };
  return { ok: true, warning: false, msg: "Strong password!", strength: 4 };
}

/** Validate confirm password */
function validateConfirm(value: string, password: string): { ok: boolean; msg: string } {
  if (!value) return { ok: false, msg: "Please confirm your password." };
  if (value !== password) return { ok: false, msg: "Passwords do not match." };
  return { ok: true, msg: "Passwords match." };
}

// ─────────────────────────────────────────────────────────────
// FIELD STATUS ICON
// ─────────────────────────────────────────────────────────────
function FieldStatus({ ok, warning, msg, touched }: {
  ok: boolean; warning: boolean; msg: string; touched: boolean;
}) {
  if (!touched) return null;
  return (
    <div className={`flex items-start gap-1.5 mt-1 text-xs ${
      ok && !warning ? "text-green-600" :
      warning        ? "text-amber-600" :
                       "text-red-600"
    }`}>
      {ok && !warning && <CheckCircle2 size={12} className="flex-shrink-0 mt-0.5" />}
      {warning        && <AlertTriangle size={12} className="flex-shrink-0 mt-0.5" />}
      {!ok            && <XCircle size={12} className="flex-shrink-0 mt-0.5" />}
      <span>{msg}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PASSWORD STRENGTH BAR
// ─────────────────────────────────────────────────────────────
function StrengthBar({ strength }: { strength: number }) {
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors  = ["", "bg-red-400", "bg-amber-400", "bg-blue-400", "bg-green-500"];
  if (strength === 0) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[1,2,3,4].map((s) => (
          <div
            key={s}
            className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
              s <= strength ? colors[strength] : "bg-gray-200"
            }`}
          />
        ))}
      </div>
      <p className={`text-xs mt-1 font-medium ${colors[strength].replace("bg-","text-").replace("-400","").replace("-500","")}`} style={{
        color: strength === 1 ? "#f87171" : strength === 2 ? "#fbbf24" : strength === 3 ? "#60a5fa" : "#22c55e"
      }}>
        {labels[strength]}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// BARANGAY AUTOCOMPLETE DROPDOWN
// ─────────────────────────────────────────────────────────────
function BarangayDropdown({
  value, onChange, onSelect,
}: {
  value: string;
  onChange: (v: string) => void;
  onSelect: (b: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const filtered = value.trim().length > 0
    ? BALAYAN_BARANGAYS.filter((b) =>
        b.toLowerCase().includes(value.toLowerCase().replace("brgy.", "").trim())
      )
    : BALAYAN_BARANGAYS;

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
        <input
          value={value}
          onChange={(e) => { onChange(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="e.g. Brgy. Tanggoy, Balayan, Batangas"
          className="w-full border border-gray-300 bg-white rounded-xl pl-10 pr-9 py-3 text-sm outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
        />
        <ChevronDown
          className="absolute right-3 top-3.5 w-4 h-4 text-gray-400 cursor-pointer"
          onClick={() => setOpen(!open)}
        />
      </div>
      {open && filtered.length > 0 && (
        <div className="absolute top-full mt-1 left-0 w-full bg-white rounded-xl shadow-xl border border-gray-100 z-50 max-h-44 overflow-y-auto">
          <p className="text-xs font-semibold text-gray-400 px-3 pt-2 pb-1 uppercase tracking-wide">
            Balayan, Batangas barangays
          </p>
          {filtered.map((b) => (
            <button
              key={b}
              type="button"
              onMouseDown={() => {
                onSelect(`${b}, Balayan, Batangas`);
                setOpen(false);
              }}
              className="w-full text-left text-sm text-gray-700 px-3 py-2 hover:bg-red-50 hover:text-[#cc0000] flex items-center gap-2 transition-colors"
            >
              <MapPin size={11} className="text-gray-400 flex-shrink-0" />
              {b}, Balayan, Batangas
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN REGISTER COMPONENT
// ─────────────────────────────────────────────────────────────
export function UserRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    accountName:   "",
    accountNumber: "",
    phone:         "",
    address:       "",
    password:      "",
    confirmPassword: "",
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPass, setShowPass]      = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting]  = useState(false);
  const [submitted,  setSubmitted]   = useState(false);
  const [aiThinking, setAiThinking]  = useState(false);
  const [globalError, setGlobalError] = useState("");

  // ── Live validation results ─────────────────────────────
  const nameResult    = validateName(form.accountName);
  const acctResult    = validateAccountNumber(form.accountNumber);
  const phoneResult   = validatePhone(form.phone);
  const addrResult    = validateAddress(form.address);
  const passResult    = validatePassword(form.password);
  const confirmResult = validateConfirm(form.confirmPassword, form.password);

  const allValid =
    nameResult.ok && acctResult.ok && phoneResult.ok &&
    addrResult.ok && passResult.ok && confirmResult.ok;

  const touch = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setGlobalError("");
    // Simulate AI thinking briefly on name & account fields
    if (field === "accountName" || field === "accountNumber") {
      setAiThinking(true);
      setTimeout(() => setAiThinking(false), 350);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Touch all fields
    setTouched({ accountName: true, accountNumber: true, phone: true, address: true, password: true, confirmPassword: true });
    if (!allValid) {
      setGlobalError("Please fix all highlighted fields before submitting.");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setTimeout(() => navigate("/login"), 2200);
    }, 1000);
  };

  // ── Success screen ──────────────────────────────────────
  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto text-white text-5xl mb-4 shadow-xl">✓</div>
          <p className="text-2xl font-bold text-white">Account Registered!</p>
          <p className="text-slate-400 mt-2 text-sm">Your account has been submitted for admin approval.</p>
          <p className="text-slate-500 mt-1 text-xs">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-slate-900 py-10">

      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#cc0000]/90 via-slate-900/95 to-slate-950" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-start lg:items-center gap-10 lg:gap-16">

        {/* ── LEFT PANEL ─────────────────────────────── */}
        <div className="w-full lg:w-1/2 text-white px-4 sm:px-8 flex flex-col justify-center drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          <p className="text-sm sm:text-base uppercase tracking-[0.22em] text-red-200 font-semibold mb-3">
            New Subscriber —
          </p>
          <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-tight">Descallar</h1>
          <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-tight text-red-400">
            Satellite Services
          </h1>
          <p className="mt-6 max-w-xl text-base sm:text-lg text-slate-100/95 leading-relaxed">
            Create your CignalCare+ subscriber account to access self-service features —
            report problems, track tickets, request technicians, and check your prepaid status online.
          </p>

          {/* AI Validation callout */}
          <div className="mt-8 bg-white/10 border border-white/20 rounded-2xl p-5 max-w-md">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#cc0000] flex items-center justify-center flex-shrink-0">
                <BrainCircuit size={18} className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold text-sm">AI-Assisted Smart Validation</p>
                <p className="text-red-200 text-xs">Active on this form</p>
              </div>
              {aiThinking && (
                <div className="ml-auto flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-300 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-red-300 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-red-300 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              )}
            </div>
            <ul className="space-y-1.5">
              {[
                "Detects random or gibberish names in real-time",
                "Validates Philippine mobile number format",
                "Checks barangay against Balayan, Batangas coverage",
                "Flags duplicate or already-registered account numbers",
                "Measures password strength instantly",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-200">
                  <CheckCircle2 size={11} className="text-green-400 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-2 text-base font-medium">
            <div className="flex items-center gap-2">
              <span className="text-red-300 text-xl">📍</span>
              <span>Langgangan, Balayan, Batangas</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-red-300 text-xl">📞</span>
              <span>0975-571-8056 / 0917-511-9647</span>
            </div>
          </div>
        </div>

        {/* ── REGISTER CARD ──────────────────────────── */}
        <div className="w-full max-w-md lg:w-[420px] bg-white/90 backdrop-blur-xl border border-red-200/40 shadow-[0_16px_40px_rgba(15,23,42,0.45)] rounded-3xl px-8 py-8 lg:ml-auto lg:mr-4 xl:mr-10 2xl:mr-16">

          {/* Card header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#cc0000] flex items-center justify-center flex-shrink-0">
              <Satellite size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Create Account</h2>
              <p className="text-xs text-gray-500">Register as a CignalCare+ subscriber</p>
            </div>
          </div>

          {/* AI thinking indicator */}
          {aiThinking && (
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 mb-4">
              <BrainCircuit size={13} className="text-blue-500 animate-pulse" />
              <p className="text-xs text-blue-600 font-medium">AI is validating your input...</p>
            </div>
          )}

          {globalError && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5 mb-4">
              <XCircle size={13} className="text-red-500 flex-shrink-0" />
              <p className="text-xs text-red-600 font-medium">{globalError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Full Name */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  value={form.accountName}
                  onChange={(e) => handleChange("accountName", e.target.value)}
                  onBlur={() => touch("accountName")}
                  placeholder="e.g. Maria Santos"
                  className={`w-full border rounded-xl pl-10 pr-3 py-3 text-sm outline-none transition-all ${
                    touched.accountName
                      ? nameResult.ok && !nameResult.warning
                        ? "border-green-400 focus:ring-2 focus:ring-green-200"
                        : nameResult.warning
                        ? "border-amber-400 focus:ring-2 focus:ring-amber-100"
                        : "border-red-400 focus:ring-2 focus:ring-red-100"
                      : "border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  } bg-white`}
                />
                {touched.accountName && (
                  <div className="absolute right-3 top-3.5">
                    {nameResult.ok && !nameResult.warning
                      ? <CheckCircle2 size={16} className="text-green-500" />
                      : nameResult.warning
                      ? <AlertTriangle size={16} className="text-amber-500" />
                      : <XCircle size={16} className="text-red-500" />
                    }
                  </div>
                )}
              </div>
              <FieldStatus
                ok={nameResult.ok} warning={nameResult.warning}
                msg={nameResult.msg} touched={!!touched.accountName}
              />
            </div>

            {/* Account Number */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Account Number <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-gray-400 mt-0.5 mb-1">8-digit number provided by Descallar Satellite Services</p>
              <div className="relative">
                <Hash className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  value={form.accountNumber}
                  onChange={(e) => handleChange("accountNumber", e.target.value.replace(/\D/g, "").slice(0, 8))}
                  onBlur={() => touch("accountNumber")}
                  placeholder="e.g. 88001116"
                  maxLength={8}
                  className={`w-full border rounded-xl pl-10 pr-9 py-3 text-sm font-mono outline-none transition-all ${
                    touched.accountNumber
                      ? acctResult.ok
                        ? "border-green-400 focus:ring-2 focus:ring-green-200"
                        : acctResult.warning
                        ? "border-amber-400 focus:ring-2 focus:ring-amber-100"
                        : "border-red-400 focus:ring-2 focus:ring-red-100"
                      : "border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  } bg-white`}
                />
                {touched.accountNumber && (
                  <div className="absolute right-3 top-3.5">
                    {acctResult.ok
                      ? <CheckCircle2 size={16} className="text-green-500" />
                      : acctResult.warning
                      ? <AlertTriangle size={16} className="text-amber-500" />
                      : <XCircle size={16} className="text-red-500" />
                    }
                  </div>
                )}
              </div>
              {/* Digit progress */}
              {form.accountNumber && (
                <div className="flex gap-0.5 mt-1.5">
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 h-1 rounded-full transition-all ${
                        i < form.accountNumber.length
                          ? acctResult.ok ? "bg-green-400" : "bg-red-400"
                          : "bg-gray-200"
                      }`}
                    />
                  ))}
                </div>
              )}
              <FieldStatus
                ok={acctResult.ok} warning={acctResult.warning}
                msg={acctResult.msg} touched={!!touched.accountNumber}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <Phone className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  onBlur={() => touch("phone")}
                  placeholder="e.g. 09175551001"
                  maxLength={13}
                  className={`w-full border rounded-xl pl-10 pr-9 py-3 text-sm outline-none transition-all ${
                    touched.phone
                      ? phoneResult.ok && !phoneResult.warning
                        ? "border-green-400 focus:ring-2 focus:ring-green-200"
                        : phoneResult.warning
                        ? "border-amber-400 focus:ring-2 focus:ring-amber-100"
                        : "border-red-400 focus:ring-2 focus:ring-red-100"
                      : "border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  } bg-white`}
                />
                {touched.phone && (
                  <div className="absolute right-3 top-3.5">
                    {phoneResult.ok && !phoneResult.warning
                      ? <CheckCircle2 size={16} className="text-green-500" />
                      : phoneResult.warning
                      ? <AlertTriangle size={16} className="text-amber-500" />
                      : <XCircle size={16} className="text-red-500" />
                    }
                  </div>
                )}
              </div>
              <FieldStatus
                ok={phoneResult.ok} warning={phoneResult.warning}
                msg={phoneResult.msg} touched={!!touched.phone}
              />
            </div>

            {/* Address — barangay autocomplete */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Barangay / Address <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-gray-400 mt-0.5 mb-1">Must be within Balayan, Batangas coverage area</p>
              <BarangayDropdown
                value={form.address}
                onChange={(v) => handleChange("address", v)}
                onSelect={(b) => { handleChange("address", b); touch("address"); }}
              />
              <FieldStatus
                ok={addrResult.ok} warning={addrResult.warning}
                msg={addrResult.msg} touched={!!touched.address}
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  onBlur={() => touch("password")}
                  placeholder="Min 8 characters"
                  className={`w-full border rounded-xl pl-10 pr-10 py-3 text-sm outline-none transition-all ${
                    touched.password
                      ? passResult.ok && !passResult.warning
                        ? "border-green-400 focus:ring-2 focus:ring-green-200"
                        : passResult.warning
                        ? "border-amber-400 focus:ring-2 focus:ring-amber-100"
                        : "border-red-400 focus:ring-2 focus:ring-red-100"
                      : "border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  } bg-white`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {touched.password && <StrengthBar strength={passResult.strength} />}
              <FieldStatus
                ok={passResult.ok} warning={passResult.warning}
                msg={passResult.msg} touched={!!touched.password}
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  type={showConfirm ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={(e) => handleChange("confirmPassword", e.target.value)}
                  onBlur={() => touch("confirmPassword")}
                  placeholder="Re-enter your password"
                  className={`w-full border rounded-xl pl-10 pr-10 py-3 text-sm outline-none transition-all ${
                    touched.confirmPassword
                      ? confirmResult.ok
                        ? "border-green-400 focus:ring-2 focus:ring-green-200"
                        : "border-red-400 focus:ring-2 focus:ring-red-100"
                      : "border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  } bg-white`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <FieldStatus
                ok={confirmResult.ok} warning={false}
                msg={confirmResult.msg} touched={!!touched.confirmPassword}
              />
            </div>

            {/* AI summary badge */}
            {Object.keys(touched).length >= 3 && (
              <div className={`flex items-start gap-2.5 rounded-xl p-3 border text-xs ${
                allValid
                  ? "bg-green-50 border-green-200 text-green-700"
                  : "bg-amber-50 border-amber-200 text-amber-700"
              }`}>
                <BrainCircuit size={14} className="flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold mb-0.5">
                    {allValid ? "✅ All fields validated — ready to submit." : "⚠️ AI detected issues in some fields."}
                  </p>
                  <p className="leading-snug">
                    {allValid
                      ? "Your information passed all smart validation checks. Click Register to create your account."
                      : "Please review the highlighted fields above. Random or invalid values cannot be accepted to protect system integrity."}
                  </p>
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-xl font-semibold shadow-md hover:scale-[1.01] hover:shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Registering...</>
                : "Create Account"
              }
            </button>

            <p className="text-center text-sm text-gray-700">
              Already have an account?{" "}
              <Link to="/login" className="text-red-600 font-semibold hover:underline">
                Login here
              </Link>
            </p>

            <div className="text-center">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="text-blue-700 font-medium underline hover:text-blue-900 text-sm"
              >
                Switch to Admin Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
