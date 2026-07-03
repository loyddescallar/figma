import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { Flag, CheckCircle2, Paperclip, X, AlertCircle, Info } from "lucide-react";
import { useAppStore, type CoverageLocation } from "../../data/store";

const CATEGORIES = [
  "Connection Issue",
  "Billing Concern",
  "Technical Problem",
  "Technician Request",
  "Other",
];

const SEVERITY = ["Minor", "Moderate", "Critical"];

type AttachedFile = { name: string; size: string; type: "image" | "video" };

export function UserReportProblem() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const { addTicket, customers } = useAppStore();

  const [form, setForm] = useState({
    accountNumber: localStorage.getItem("userAccountNumber") || "",
    fullName:      localStorage.getItem("userAccountName")   || "",
    contactNumber: "",
    category:      "",
    severity:      "Minor",
    subject:       "",
    affectedChannel: "",
    dateStarted:   "",
    notes:         "",
  });
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const set = (key: string, val: string) => {
    setForm((p) => ({ ...p, [key]: val }));
    setErrors((p) => ({ ...p, [key]: "" }));
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const mapped: AttachedFile[] = files.map((f) => ({
      name: f.name,
      size: f.size > 1_000_000 ? `${(f.size / 1_000_000).toFixed(1)} MB` : `${(f.size / 1000).toFixed(0)} KB`,
      type: f.type.startsWith("video") ? "video" : "image",
    }));
    setAttachments((p) => [...p, ...mapped]);
    e.target.value = "";
  };

  const removeAttachment = (i: number) =>
    setAttachments((p) => p.filter((_, idx) => idx !== i));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.accountNumber.trim()) e.accountNumber = "Account number is required.";
    if (!form.fullName.trim())      e.fullName      = "Full name is required.";
    if (!form.contactNumber.trim()) e.contactNumber = "Contact number is required.";
    if (!form.category)             e.category      = "Please select a category.";
    if (!form.subject.trim())       e.subject       = "Please describe the issue.";
    return e;
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => {
      // Find customer location
      const cust = customers.find(c => c.accountNumber === form.accountNumber);
      const location: CoverageLocation = (cust?.location as CoverageLocation) || "Balayan";
      addTicket({
        user_id: cust?.id || 999,
        accountName:   form.fullName,
        accountNumber: form.accountNumber,
        category:      form.category,
        subject:       form.subject,
        status:        "Received",
        location,
        created_at:    new Date().toISOString().replace("T", " ").slice(0, 19),
        updated_at:    null,
      });
      setLoading(false);
      setSuccess(true);
    }, 900);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="bg-white border border-gray-100 shadow-xl rounded-3xl p-10 max-w-sm w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
            <CheckCircle2 size={32} className="text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">Ticket Submitted!</h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            Your report has been received. Our admin will review it and get back to you shortly.
            You can track the status under <strong>My Tickets</strong>.
          </p>
          <button
            onClick={() => navigate("/user/tickets")}
            className="w-full bg-[#cc0000] hover:bg-red-700 text-white py-3 rounded-xl font-semibold transition"
          >
            View My Tickets
          </button>
          <button
            onClick={() => { setSuccess(false); setForm({ accountNumber:"", fullName:"", contactNumber:"", category:"", severity:"Minor", subject:"", affectedChannel:"", dateStarted:"", notes:"" }); setAttachments([]); }}
            className="w-full border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold transition hover:border-gray-300"
          >
            Submit Another Report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-16">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <Flag size={20} className="text-[#cc0000]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Report a Problem</h1>
            <p className="text-sm text-slate-500">Tell us what's wrong — the more detail, the faster we can help.</p>
          </div>
        </div>

        {/* Admin tip */}
        <div className="mt-4 mb-6 flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
          <Info size={14} className="text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700 leading-relaxed">
            <strong>Tip:</strong> Include your account number, the exact channel or error message you're seeing,
            and when the problem started. Attaching a photo or video of your screen helps our admin diagnose the issue much faster.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* ── SECTION 1: Your Information ── */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your Information</p>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Account Number *" error={errors.accountNumber}>
                <input
                  value={form.accountNumber}
                  onChange={(e) => set("accountNumber", e.target.value)}
                  placeholder="e.g. 88773322"
                  className={inputCls(!!errors.accountNumber)}
                />
              </Field>
              <Field label="Full Name *" error={errors.fullName}>
                <input
                  value={form.fullName}
                  onChange={(e) => set("fullName", e.target.value)}
                  placeholder="Juan Dela Cruz"
                  className={inputCls(!!errors.fullName)}
                />
              </Field>
              <Field label="Contact Number *" error={errors.contactNumber}>
                <input
                  value={form.contactNumber}
                  onChange={(e) => set("contactNumber", e.target.value)}
                  placeholder="09XXXXXXXXX"
                  className={inputCls(!!errors.contactNumber)}
                />
              </Field>
            </div>
          </div>

          {/* ── SECTION 2: Problem Details ── */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Problem Details</p>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Category *" error={errors.category}>
                <select
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                  className={inputCls(!!errors.category)}
                >
                  <option value="">Select category...</option>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Severity Level">
                <div className="flex gap-2">
                  {SEVERITY.map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => set("severity", s)}
                      className={`flex-1 py-2 rounded-lg border text-xs font-semibold transition ${
                        form.severity === s
                          ? s === "Critical" ? "border-red-500 bg-red-50 text-red-600"
                            : s === "Moderate" ? "border-amber-400 bg-amber-50 text-amber-700"
                            : "border-green-400 bg-green-50 text-green-700"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Affected Channel / Channel No." hint="e.g. HBO (Ch. 59)">
                <input
                  value={form.affectedChannel}
                  onChange={(e) => set("affectedChannel", e.target.value)}
                  placeholder="HBO, CNN, Ch. 59..."
                  className={inputCls(false)}
                />
              </Field>
              <Field label="When did it start?">
                <input
                  type="date"
                  value={form.dateStarted}
                  onChange={(e) => set("dateStarted", e.target.value)}
                  className={inputCls(false)}
                />
              </Field>
            </div>

            <Field label="Subject / Description *" error={errors.subject}>
              <textarea
                value={form.subject}
                onChange={(e) => set("subject", e.target.value)}
                placeholder="Describe exactly what's happening — e.g. 'No signal since 8 AM, box shows E16 error, tried unplugging but still not working...'"
                className={`${inputCls(!!errors.subject)} min-h-[120px] resize-none`}
              />
            </Field>

            <Field label="Additional Notes" hint="Anything else the admin should know">
              <textarea
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="e.g. Problem only happens at night, neighbors have the same issue..."
                className={`${inputCls(false)} min-h-[80px] resize-none`}
              />
            </Field>
          </div>

          {/* ── SECTION 3: Attachments ── */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Attachments <span className="normal-case font-normal text-gray-400">(optional)</span></p>
            <p className="text-xs text-slate-500">A photo or short video of your screen or dish setup helps our admin diagnose the problem faster.</p>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 border-2 border-dashed border-gray-300 hover:border-[#cc0000] hover:bg-red-50 transition rounded-xl px-4 py-3 text-sm text-gray-500 hover:text-[#cc0000] w-full justify-center"
            >
              <Paperclip size={15} />
              Click to attach photos or videos
            </button>
            <input ref={fileRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={handleFile} />

            {attachments.length > 0 && (
              <div className="space-y-2">
                {attachments.map((f, i) => (
                  <div key={i} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${f.type === "video" ? "bg-blue-100 text-blue-600" : "bg-green-100 text-green-600"}`}>
                        {f.type}
                      </span>
                      <span className="text-xs text-gray-700 truncate max-w-[200px]">{f.name}</span>
                      <span className="text-xs text-gray-400">{f.size}</span>
                    </div>
                    <button type="button" onClick={() => removeAttachment(i)} className="text-gray-400 hover:text-red-500 transition">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Error summary */}
          {Object.keys(errors).length > 0 && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
              <p className="text-xs text-red-700">Please fill in all required fields before submitting.</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-[#cc0000] text-white py-3.5 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 ${loading ? "opacity-60 cursor-not-allowed" : "hover:bg-red-700"}`}
          >
            <Flag size={15} />
            {loading ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </main>
    </div>
  );
}

// ── Helpers ──
function inputCls(hasError: boolean) {
  return `w-full border rounded-xl px-3 py-2.5 text-sm outline-none transition focus:ring-1 bg-white ${
    hasError ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-gray-200 focus:border-[#cc0000] focus:ring-red-100"
  }`;
}

function Field({ label, error, hint, children }: {
  label: string; error?: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-semibold text-gray-700">{label}</label>
      {hint && <p className="text-xs text-gray-400">{hint}</p>}
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}