import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { Wrench, CheckCircle2, Paperclip, X, AlertCircle, Info } from "lucide-react";
import { useAppStore, type CoverageLocation } from "../../data/store";

const SERVICE_TYPES = [
  "Signal / Dish Repair",
  "Dish Realignment",
  "Cable Replacement",
  "Box Replacement / Swap",
  "New Installation",
  "Relocation of Equipment",
  "Other",
];

const URGENCY = ["Normal", "Urgent", "Emergency"];

type AttachedFile = { name: string; size: string; type: "image" | "video" };

export function UserTechRequest() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const { addTechRequest, customers } = useAppStore();

  const [form, setForm] = useState({
    accountNumber: localStorage.getItem("userAccountNumber") || "",
    name:          localStorage.getItem("userAccountName")   || "",
    address:       "",
    landmark:      "",
    phone:         "",
    altPhone:      "",
    serviceType:   "",
    urgency:       "Normal",
    preferredDate: "",
    preferredTime: "",
    reason:        "",
  });

  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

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
    if (!form.name.trim())          e.name          = "Full name is required.";
    if (!form.address.trim())       e.address       = "Address is required.";
    if (!form.phone.trim())         e.phone         = "Phone number is required.";
    if (!form.serviceType)          e.serviceType   = "Please select a service type.";
    if (!form.reason.trim())        e.reason        = "Please describe your issue.";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSubmitting(true);
    setTimeout(() => {
      const cust = customers.find(c => c.accountNumber === form.accountNumber);
      const location: CoverageLocation = (cust?.location as CoverageLocation) || "Balayan";
      addTechRequest({
        user_id:         cust?.id || 999,
        accountNumber:   form.accountNumber,
        contactName:     form.name,
        contactPhone:    form.phone,
        issueDescription: form.reason,
        location,
        barangay:        form.address,
        status:          "Received",
        created_at:      new Date().toISOString().replace("T", " ").slice(0, 19),
        updated_at:      null,
        scheduledDate:   form.preferredDate || null,
        assignedTech:    null,
      });
      setSubmitting(false);
      setShowSuccess(true);
    }, 1200);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="bg-white border border-gray-100 shadow-xl rounded-3xl p-10 max-w-sm w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
            <CheckCircle2 size={32} className="text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">Request Submitted!</h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            Your technician request has been received. A support ticket was created so you can
            track the status and chat with our team.
          </p>
          <button
            onClick={() => navigate("/user/tickets")}
            className="w-full bg-[#cc0000] hover:bg-red-700 text-white py-3 rounded-xl font-semibold transition"
          >
            View My Tickets
          </button>
          <button
            onClick={() => { setShowSuccess(false); setForm({ accountNumber:"", name:"", address:"", landmark:"", phone:"", altPhone:"", serviceType:"", urgency:"Normal", preferredDate:"", preferredTime:"", reason:"" }); setAttachments([]); }}
            className="w-full border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold hover:border-gray-300 transition"
          >
            Submit Another Request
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
            <Wrench size={20} className="text-[#cc0000]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Request a Technician</h1>
            <p className="text-sm text-slate-500">Fill out the form to schedule an on-site technician visit.</p>
          </div>
        </div>

        {/* Tip banner */}
        <div className="mt-4 mb-6 flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
          <Info size={14} className="text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700 leading-relaxed">
            <strong>Tip:</strong> Be as specific as possible with your address and add a landmark so our technician can find your location quickly.
            Attaching a photo of the damaged equipment or dish will help the technician come prepared.
          </p>
        </div>

        <div className="space-y-5">

          {/* ── SECTION 1: Account & Contact ── */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Account & Contact</p>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Account Number *" error={errors.accountNumber}>
                <input value={form.accountNumber} onChange={(e) => set("accountNumber", e.target.value)}
                  placeholder="e.g. 88773322" className={inputCls(!!errors.accountNumber)} />
              </Field>
              <Field label="Full Name *" error={errors.name}>
                <input value={form.name} onChange={(e) => set("name", e.target.value)}
                  placeholder="Juan Dela Cruz" className={inputCls(!!errors.name)} />
              </Field>
              <Field label="Phone Number *" error={errors.phone}>
                <input value={form.phone} onChange={(e) => set("phone", e.target.value)}
                  placeholder="09XXXXXXXXX" className={inputCls(!!errors.phone)} />
              </Field>
              <Field label="Alternative Contact No." hint="Optional backup number">
                <input value={form.altPhone} onChange={(e) => set("altPhone", e.target.value)}
                  placeholder="09XXXXXXXXX" className={inputCls(false)} />
              </Field>
            </div>
          </div>

          {/* ── SECTION 2: Location ── */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Location</p>

            <Field label="Complete Service Address *" error={errors.address}>
              <input value={form.address} onChange={(e) => set("address", e.target.value)}
                placeholder="House No., Street, Barangay, Balayan, Batangas" className={inputCls(!!errors.address)} />
            </Field>
            <Field label="Landmark / Directions" hint="Helps the technician find you faster">
              <input value={form.landmark} onChange={(e) => set("landmark", e.target.value)}
                placeholder="e.g. Near the school, beside the sari-sari store..." className={inputCls(false)} />
            </Field>
          </div>

          {/* ── SECTION 3: Service Details ── */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Service Details</p>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Type of Service *" error={errors.serviceType}>
                <select value={form.serviceType} onChange={(e) => set("serviceType", e.target.value)}
                  className={inputCls(!!errors.serviceType)}>
                  <option value="">Select service type...</option>
                  {SERVICE_TYPES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Urgency Level">
                <div className="flex gap-2">
                  {URGENCY.map((u) => (
                    <button type="button" key={u} onClick={() => set("urgency", u)}
                      className={`flex-1 py-2 rounded-lg border text-xs font-semibold transition ${
                        form.urgency === u
                          ? u === "Emergency" ? "border-red-500 bg-red-50 text-red-600"
                            : u === "Urgent" ? "border-amber-400 bg-amber-50 text-amber-700"
                            : "border-green-400 bg-green-50 text-green-700"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Preferred Date">
                <input type="date" value={form.preferredDate} onChange={(e) => set("preferredDate", e.target.value)}
                  className={inputCls(false)} />
              </Field>
              <Field label="Preferred Time">
                <input type="time" value={form.preferredTime} onChange={(e) => set("preferredTime", e.target.value)}
                  className={inputCls(false)} />
              </Field>
            </div>

            <Field label="Issue Description *" error={errors.reason}>
              <textarea value={form.reason} onChange={(e) => set("reason", e.target.value)}
                placeholder="Describe the problem in detail — e.g. 'Dish was hit by strong wind, now has no signal. The LNB arm appears bent.'"
                className={`${inputCls(!!errors.reason)} min-h-[110px] resize-none`} />
            </Field>
          </div>

          {/* ── SECTION 4: Attachments ── */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Attachments <span className="normal-case font-normal text-gray-400">(optional)</span>
            </p>
            <p className="text-xs text-slate-500">
              A photo of your dish, cable, or box helps the technician bring the right tools and parts.
            </p>
            <button type="button" onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 border-2 border-dashed border-gray-300 hover:border-[#cc0000] hover:bg-red-50 transition rounded-xl px-4 py-3 text-sm text-gray-500 hover:text-[#cc0000] w-full justify-center">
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

          {/* Submit */}
          <button onClick={handleSubmit} disabled={submitting}
            className={`w-full bg-[#cc0000] text-white py-3.5 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 ${submitting ? "opacity-60 cursor-not-allowed" : "hover:bg-red-700"}`}>
            <Wrench size={15} />
            {submitting ? "Submitting..." : "Submit Technician Request"}
          </button>
        </div>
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