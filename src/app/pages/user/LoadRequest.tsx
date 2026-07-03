import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import {
  Tv, Satellite, CheckCircle2, X, AlertTriangle, Upload, Camera,
  Wifi, WifiOff, CreditCard, Smartphone, Star, Film, ChevronRight,
  ArrowLeft, Copy, Shield, Zap, ReceiptText, Languages, RefreshCw,
  Ban, Wrench, Check,
} from "lucide-react";
import { useAppStore, type CoverageLocation } from "../../data/store";
import { prepaidPlans, type PrepaidPlan } from "../../data/prepaidPlans";

// ── PAYMENT DETAILS ──────────────────────────────────────────────────────────
const PAYMENT = {
  name:   "Manuel D. Descallar",
  number: "09175119647",
  gcash:  { qrValue: "https://me.gcash.com/send/09175119647", color: "blue"    },
  maya:   { qrValue: "https://link.maya.ph/pay/09175119647",  color: "emerald" },
};

// ── LOAD PLANS ───────────────────────────────────────────────────────────────
const LOAD_PLANS = [
  { id: "200",  name: "Load 200",  amount: 200,  icon: CreditCard, desc: "78 channels · 30 days"  },
  { id: "300",  name: "Load 300",  amount: 300,  icon: Star,       desc: "90 channels · 30 days"  },
  { id: "450",  name: "Load 450",  amount: 450,  icon: Star,       desc: "108 channels · 30 days" },
  { id: "500",  name: "Load 500",  amount: 500,  icon: Tv,         desc: "122 channels · 30 days" },
  { id: "600",  name: "Load 600",  amount: 600,  icon: Film,       desc: "137 channels · 30 days" },
  { id: "800",  name: "Load 800",  amount: 800,  icon: CreditCard, desc: "152 channels · 30 days" },
  { id: "1000", name: "Load 1000", amount: 1000, icon: Wifi,       desc: "169 channels · 30 days" },
];

// ── CHANNEL CATEGORIES ───────────────────────────────────────────────────────
const CHANNEL_CATS = ["All","Entertainment","Movies","News","Sports","Kids","Educational","Religious","Shopping","Radio","Others"];

// ── ERROR TYPES ──────────────────────────────────────────────────────────────
type DiagnosticError = "No Signal" | "Weak Signal" | "Smartcard Error" | "Please Subscribe" | "Unknown";

const ERROR_CARDS: { id: DiagnosticError; icon: typeof WifiOff; label_en: string; label_tl: string; desc_en: string; desc_tl: string; color: string; fixable: boolean }[] = [
  { id: "No Signal",        icon: WifiOff,      label_en: "No Signal",        label_tl: "Walang Signal",       desc_en: "Black or blue screen — no image",          desc_tl: "Itim o asul na screen — walang larawan",  color: "border-red-300 bg-red-50",     fixable: true  },
  { id: "Weak Signal",      icon: Wifi,         label_en: "Weak Signal",      label_tl: "Mahinang Signal",     desc_en: "Pixelated or frozen image",                desc_tl: "Pixelated o naka-freeze na larawan",       color: "border-orange-300 bg-orange-50", fixable: true  },
  { id: "Smartcard Error",  icon: CreditCard,   label_en: "Smartcard Error",  label_tl: "Error sa Smartcard",  desc_en: "\"Check Smartcard\" message on screen",    desc_tl: "Mensahe na \"Check Smartcard\" sa screen",  color: "border-amber-300 bg-amber-50", fixable: true  },
  { id: "Please Subscribe", icon: Star,         label_en: "Please Subscribe", label_tl: "Mag-subscribe",       desc_en: "Subscription expired — need to reload",    desc_tl: "Naubos ang subscription — kailangan ng reload", color: "border-green-300 bg-green-50", fixable: false },
  { id: "Unknown",          icon: Smartphone,   label_en: "Something Else",   label_tl: "Iba Pa",              desc_en: "Other message or unrecognized screen",     desc_tl: "Ibang mensahe o di-kilalang screen",       color: "border-gray-300 bg-gray-50",   fixable: true  },
];

// ── TRANSLATIONS ─────────────────────────────────────────────────────────────
const T = {
  en: {
    title:         "Remote Prepaid Loading",
    subtitle:      "Reload your Cignal account from home",
    lang:          "Filipino",
    step1label:    "Signal Check",
    step2label:    "Pick a Plan",
    step3label:    "Payment",
    step4label:    "Submit Proof",
    ch1q:          "Does Channel 1 on your TV have a picture right now?",
    ch1sub:        "Turn on your TV and navigate to Channel 1 first before answering.",
    yes:           "Yes, Channel 1 has a picture",
    no:            "No, Channel 1 has no picture",
    warnTitle:     "⚠️ Please Be Sure Before Proceeding",
    warnMsg:       "If your Cignal is experiencing another issue we haven't detected, we cannot refund your payment once sent via GCash or Maya. Only proceed if you are completely sure your signal is working and you simply need to reload.",
    warnProceed:   "I'm Sure — Proceed to Reload",
    warnBack:      "Go Back",
    diagTitle:     "What do you see on your screen?",
    diagSub:       "Upload or take a photo of your TV screen so we can check it, or select what you see below.",
    uploadBtn:     "Upload Photo",
    cameraBtn:     "Take Photo",
    analyzing:     "Analyzing your TV screen...",
    analyzeNote:   "Please wait — we're reading the screen",
    pickerTitle:   "Or select what you see on your TV:",
    proceedBtn:    "Proceed to Plan Selection →",
    blockBtn:      "Take Me to the Fix",
    planTitle:     "Choose Your Load Plan",
    planSub:       "Select the plan you want to reload. Tap a card to view included channels.",
    selectPlan:    "Select This Plan →",
    viewCh:        "View channels →",
    payTitle:      "Choose Payment Method",
    paySub:        "Select GCash or Maya to see the QR code and payment details.",
    payNote:       "Scan the QR code or send directly to the number below.",
    paidBtn:       "I've Paid — Continue →",
    receiptTitle:  "Submit Your Payment Receipt",
    receiptSub:    "Upload your GCash or Maya receipt. We'll auto-read the reference number.",
    receiptNote:   "Make sure the reference number is visible.",
    readingReceipt:"Reading your receipt...",
    refLabel:      "Reference Number",
    refPlaceholder:"e.g. GCX20260322001234 or MYA20260322001234",
    submitBtn:     "Submit Load Request",
    successTitle:  "Request Submitted!",
    successMsg:    "Your load request has been received. We will verify your payment and update your account shortly.",
    dashBtn:       "Back to Dashboard",
  },
  tl: {
    title:         "Remote Prepaid Loading",
    subtitle:      "I-reload ang iyong Cignal account mula sa bahay",
    lang:          "English",
    step1label:    "Tsek ng Signal",
    step2label:    "Pumili ng Plan",
    step3label:    "Bayad",
    step4label:    "I-submit ang Patunay",
    ch1q:          "Mayroon bang larawan ang Channel 1 sa inyong TV ngayon?",
    ch1sub:        "I-on ang inyong TV at pumunta sa Channel 1 bago sumagot.",
    yes:           "Oo, mayroon pang larawan ang Channel 1",
    no:            "Hindi, walang larawan ang Channel 1",
    warnTitle:     "⚠️ Tiyakin Muna Bago Magpatuloy",
    warnMsg:       "Kung ang inyong Cignal ay may ibang problema na hindi pa namin natukoy, hindi namin maaaring ibalik ang inyong bayad na naipadala na sa GCash o Maya. Magpatuloy lamang kung talagang sigurado kayong gumagana ang signal at kailangan lang ng reload.",
    warnProceed:   "Sigurado Ako — Magpatuloy sa Reload",
    warnBack:      "Bumalik",
    diagTitle:     "Ano ang nakikita ninyo sa screen?",
    diagSub:       "Mag-upload o kumuha ng larawan ng inyong TV screen para masuri namin, o piliin ang nakikita ninyo sa ibaba.",
    uploadBtn:     "Mag-upload ng Larawan",
    cameraBtn:     "Kumuha ng Larawan",
    analyzing:     "Sinusuri ang inyong TV screen...",
    analyzeNote:   "Sandali lamang — binabasa namin ang screen",
    pickerTitle:   "O piliin ang nakikita ninyo sa TV:",
    proceedBtn:    "Magpatuloy sa Pagpili ng Plan →",
    blockBtn:      "Dalhin Ako sa Solusyon",
    planTitle:     "Pumili ng Load Plan",
    planSub:       "Piliin ang plan na gusto ninyong i-reload. I-tap ang card para makita ang mga kasama na channels.",
    selectPlan:    "Piliin ang Plan na Ito →",
    viewCh:        "Tingnan ang mga channel →",
    payTitle:      "Pumili ng Paraan ng Bayad",
    paySub:        "Pumili ng GCash o Maya para makita ang QR code at detalye ng bayad.",
    payNote:       "I-scan ang QR code o direktang ipadala sa numero sa ibaba.",
    paidBtn:       "Nabayaran Ko Na — Magpatuloy →",
    receiptTitle:  "I-submit ang Resibo ng Bayad",
    receiptSub:    "I-upload ang inyong GCash o Maya resibo. Awtomatiko naming mababasa ang reference number.",
    receiptNote:   "Tiyaking nakikita ang reference number.",
    readingReceipt:"Binabasa ang inyong resibo...",
    refLabel:      "Reference Number",
    refPlaceholder:"hal. GCX20260322001234 o MYA20260322001234",
    submitBtn:     "I-submit ang Load Request",
    successTitle:  "Natanggap ang Request!",
    successMsg:    "Natanggap na ang inyong load request. Ibe-verify namin ang inyong bayad at ia-update ang inyong account.",
    dashBtn:       "Bumalik sa Dashboard",
  },
};

type WizardStep = "channel-check" | "screen-diagnosis" | "plan-select" | "payment" | "submit-receipt" | "success";
type Lang = "en" | "tl";

const stepVariants = {
  enter:  { opacity: 0, y: 24 },
  center: { opacity: 1, y: 0  },
  exit:   { opacity: 0, y: -16 },
};

export function LoadRequest() {
  const navigate = useNavigate();
  const { addLoadRequest, addNotification } = useAppStore();

  const [lang,           setLang]           = useState<Lang>("en");
  const [step,           setStep]           = useState<WizardStep>("channel-check");
  const [showWarn,       setShowWarn]       = useState(false);
  const [screenPhoto,    setScreenPhoto]    = useState<string | null>(null);
  const [analyzing,      setAnalyzing]      = useState(false);
  const [pickerVisible,  setPickerVisible]  = useState(false);
  const [selectedError,  setSelectedError]  = useState<DiagnosticError | null>(null);
  const [showBlock,      setShowBlock]      = useState(false);
  const [selectedPlan,   setSelectedPlan]   = useState<typeof LOAD_PLANS[0] | null>(null);
  const [planData,       setPlanData]       = useState<PrepaidPlan | null>(null);
  const [channelCat,     setChannelCat]     = useState("All");
  const [showChModal,    setShowChModal]    = useState(false);
  const [payMethod,      setPayMethod]      = useState<"GCash" | "Maya" | null>(null);
  const [copied,         setCopied]         = useState(false);
  const [receiptPhoto,   setReceiptPhoto]   = useState<string | null>(null);
  const [readingReceipt, setReadingReceipt] = useState(false);
  const [refNo,          setRefNo]          = useState("");
  const [submitting,     setSubmitting]     = useState(false);
  const [shakeBlock,     setShakeBlock]     = useState(false);

  const fileRef     = useRef<HTMLInputElement>(null);
  const cameraRef   = useRef<HTMLInputElement>(null);
  const receiptRef  = useRef<HTMLInputElement>(null);

  const t = T[lang];

  const toggleLang = () => setLang((l) => l === "en" ? "tl" : "en");

  // ── Step helpers ──────────────────────────────────────────────────────────
  const stepIndex = (): number => {
    if (step === "channel-check" || step === "screen-diagnosis") return 0;
    if (step === "plan-select")    return 1;
    if (step === "payment")        return 2;
    if (step === "submit-receipt") return 3;
    return 4;
  };

  const stepDone = (n: number) => stepIndex() > n;
  const stepActive = (n: number) => stepIndex() === n;

  // ── Screen photo upload ──────────────────────────────────────────────────
  const handleScreenPhoto = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setScreenPhoto(e.target?.result as string);
      setAnalyzing(true);
      setPickerVisible(false);
      // Simulate OCR analysis
      setTimeout(() => {
        setAnalyzing(false);
        setPickerVisible(true);
      }, 2500);
    };
    reader.readAsDataURL(file);
  }, []);

  // ── Receipt upload ────────────────────────────────────────────────────────
  const handleReceiptPhoto = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setReceiptPhoto(e.target?.result as string);
      setReadingReceipt(true);
      setRefNo("");
      // Simulate OCR reading the reference number
      setTimeout(() => {
        const mock = `${payMethod === "GCash" ? "GCX" : "MYA"}${Date.now().toString().slice(-12)}`;
        setRefNo(mock);
        setReadingReceipt(false);
      }, 2200);
    };
    reader.readAsDataURL(file);
  }, [payMethod]);

  // ── Error selection ───────────────────────────────────────────────────────
  const handleErrorSelect = (err: DiagnosticError) => {
    setSelectedError(err);
    const card = ERROR_CARDS.find((c) => c.id === err);
    if (card && !card.fixable) {
      // "Please Subscribe" — allowed to proceed
    } else {
      setShowBlock(true);
      setShakeBlock(false);
      setTimeout(() => setShakeBlock(true), 50);
    }
  };

  const blockCard = ERROR_CARDS.find((c) => c.id === selectedError);

  // ── Hard block redirect ───────────────────────────────────────────────────
  const handleGoToFix = () => {
    if (selectedError === "No Signal" || selectedError === "Weak Signal") {
      navigate("/troubleshoot");
    } else if (selectedError === "Smartcard Error") {
      navigate("/troubleshoot");
    } else {
      navigate("/user/technician-request");
    }
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = () => {
    if (!selectedPlan || !payMethod || !refNo.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      const accountNumber = localStorage.getItem("userAccountNumber") || "88773322";
      const accountName   = localStorage.getItem("userAccountName") || "Loyd Descallar";
      const location = (localStorage.getItem("userLocation") || "Balayan") as CoverageLocation;
      addLoadRequest({
        account_number:    accountNumber,
        account_name:      accountName,
        plan_name:         selectedPlan.name,
        amount:            selectedPlan.amount,
        payment_method:    payMethod,
        reference_no:      refNo.trim(),
        receipt_photo:     receiptPhoto,
        screen_photo:      screenPhoto,
        diagnostic_result: selectedError,
        status:            "Received",
        location,
        created_at:        new Date().toISOString().replace("T", " ").slice(0, 19),
        updated_at:        null,
      });
      addNotification({
        account_number: accountNumber,
        message: `Your ${selectedPlan.name} request has been received. We are now reviewing your payment.`,
        type: "info",
        read: false,
        created_at: new Date().toISOString().replace("T", " ").slice(0, 19),
      });
      setSubmitting(false);
      setStep("success");
    }, 1500);
  };

  const copyNumber = () => {
    navigator.clipboard.writeText(PAYMENT.number).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredChannels = planData
    ? (channelCat === "All" ? planData.channels : planData.channels.filter((c) => c.category === channelCat))
    : [];

  const qrCfg = payMethod === "GCash" ? PAYMENT.gcash : PAYMENT.maya;
  const qrData = payMethod ? `${qrCfg.qrValue}?amount=${selectedPlan?.amount}&note=Cignal+${selectedPlan?.name.replace(" ", "+")}` : "";

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-white pb-20">

      {/* ── TOP HEADER ──────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-[#cc0000] to-[#880000] px-4 pt-8 pb-16">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => navigate("/user")} className="flex items-center gap-2 text-red-200 hover:text-white text-sm transition">
              <ArrowLeft size={16} /> Back to Dashboard
            </button>
            <button
              onClick={toggleLang}
              className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs px-3 py-1.5 rounded-full transition font-semibold"
            >
              <Languages size={13} /> {t.lang}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Satellite size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-white text-2xl font-extrabold">{t.title}</h1>
              <p className="text-red-200 text-sm">{t.subtitle}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── PROGRESS CARD ────────────────────────────────────────────────── */}
      <div className="max-w-2xl mx-auto px-4 -mt-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-5 mb-6"
        >
          <div className="flex items-center gap-2">
            {[t.step1label, t.step2label, t.step3label, t.step4label].map((label, i) => (
              <div key={i} className="flex items-center gap-2 flex-1 min-w-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold transition-all ${
                  stepDone(i)   ? "bg-green-500 text-white shadow-sm" :
                  stepActive(i) ? "bg-[#cc0000] text-white shadow-md shadow-red-200" :
                                  "bg-gray-100 text-gray-400"
                }`}>
                  {stepDone(i) ? <Check size={13} /> : i + 1}
                </div>
                <span className={`text-xs font-semibold truncate hidden sm:block ${stepActive(i) ? "text-[#cc0000]" : stepDone(i) ? "text-green-600" : "text-gray-400"}`}>
                  {label}
                </span>
                {i < 3 && <div className={`flex-1 h-[2px] rounded-full ${stepDone(i) ? "bg-green-400" : "bg-gray-100"}`} />}
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── STEP CONTENT ─────────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: "easeOut" }}
          >

            {/* ════════════════════════════════════════════════════════════
                STEP 1 — CHANNEL 1 CHECK
            ════════════════════════════════════════════════════════════ */}
            {step === "channel-check" && (
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                      <Tv size={20} className="text-[#cc0000]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold tracking-[0.2em] text-[#cc0000] uppercase">{t.step1label}</p>
                      <p className="text-xs text-slate-500">{t.ch1sub}</p>
                    </div>
                  </div>

                  <p className="text-gray-800 font-bold mb-6 leading-snug">{t.ch1q}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* YES */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setShowWarn(true)}
                      className="group rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 p-[1.5px] shadow hover:shadow-lg transition"
                    >
                      <div className="rounded-[1rem] bg-white h-full px-4 py-5 flex flex-col items-center gap-2 group-hover:bg-green-50 transition">
                        <CheckCircle2 size={32} className="text-green-500" />
                        <span className="font-bold text-gray-800 text-center text-sm">{t.yes}</span>
                      </div>
                    </motion.button>

                    {/* NO */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setStep("screen-diagnosis")}
                      className="group rounded-2xl bg-gradient-to-br from-orange-500 via-rose-400 to-pink-500 p-[1.5px] shadow hover:shadow-lg transition"
                    >
                      <div className="rounded-[1rem] bg-white h-full px-4 py-5 flex flex-col items-center gap-2 group-hover:bg-red-50 transition">
                        <WifiOff size={32} className="text-red-400" />
                        <span className="font-bold text-gray-800 text-center text-sm">{t.no}</span>
                      </div>
                    </motion.button>
                  </div>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════
                STEP 1b — SCREEN DIAGNOSIS
            ════════════════════════════════════════════════════════════ */}
            {step === "screen-diagnosis" && (
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
                      <Smartphone size={20} className="text-orange-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold tracking-[0.2em] text-orange-500 uppercase">Screen Diagnosis</p>
                      <p className="text-xs text-slate-500">{t.diagSub}</p>
                    </div>
                  </div>

                  <p className="text-gray-800 font-bold mb-4">{t.diagTitle}</p>

                  {/* Upload Area */}
                  {!screenPhoto && !analyzing && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <div
                        className="border-2 border-dashed border-gray-200 rounded-2xl p-8 flex flex-col items-center gap-3 bg-gray-50 hover:border-[#cc0000] hover:bg-red-50 transition cursor-pointer"
                        onClick={() => fileRef.current?.click()}
                      >
                        <Upload size={36} className="text-gray-300" />
                        <p className="text-sm text-gray-500 font-medium">Tap to upload a photo of your TV screen</p>
                        <p className="text-xs text-gray-400">JPG, PNG, HEIC accepted</p>
                      </div>
                      <div className="flex gap-3 mt-3">
                        <button
                          onClick={() => fileRef.current?.click()}
                          className="flex-1 flex items-center justify-center gap-2 bg-[#cc0000] hover:bg-red-700 text-white text-sm font-semibold py-2.5 rounded-xl transition"
                        >
                          <Upload size={15} /> {t.uploadBtn}
                        </button>
                        <button
                          onClick={() => cameraRef.current?.click()}
                          className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-[#cc0000] text-gray-700 hover:text-[#cc0000] text-sm font-semibold py-2.5 rounded-xl transition"
                        >
                          <Camera size={15} /> {t.cameraBtn}
                        </button>
                      </div>
                      <input ref={fileRef}   type="file" accept="image/*"            className="hidden" onChange={(e) => e.target.files?.[0] && handleScreenPhoto(e.target.files[0])} />
                      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && handleScreenPhoto(e.target.files[0])} />
                    </motion.div>
                  )}

                  {/* Analyzing */}
                  {analyzing && (
                    <motion.div
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="flex flex-col items-center gap-4 py-8"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                        className="w-14 h-14 rounded-full border-4 border-gray-100 border-t-[#cc0000]"
                      />
                      <div className="text-center">
                        <p className="font-semibold text-gray-800">{t.analyzing}</p>
                        <p className="text-xs text-slate-400 mt-1">{t.analyzeNote}</p>
                      </div>
                      {screenPhoto && (
                        <img src={screenPhoto} alt="TV screen" className="w-40 h-28 object-cover rounded-xl border border-gray-200 opacity-60" />
                      )}
                    </motion.div>
                  )}

                  {/* Visual Picker */}
                  {pickerVisible && !showBlock && (
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                      {screenPhoto && (
                        <div className="flex items-center gap-3 mb-4 bg-gray-50 rounded-xl p-3 border border-gray-100">
                          <img src={screenPhoto} alt="Uploaded" className="w-20 h-14 object-cover rounded-lg border border-gray-200" />
                          <div>
                            <p className="text-xs text-green-600 font-semibold">Photo received</p>
                            <p className="text-xs text-gray-500 mt-0.5">We couldn't clearly detect the error. Please select below:</p>
                          </div>
                          <button onClick={() => { setScreenPhoto(null); setPickerVisible(false); }} className="ml-auto text-gray-400 hover:text-gray-600">
                            <RefreshCw size={14} />
                          </button>
                        </div>
                      )}

                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{t.pickerTitle}</p>
                      <div className="grid grid-cols-1 gap-2">
                        {ERROR_CARDS.map((card) => {
                          const Icon = card.icon;
                          const isSelected = selectedError === card.id;
                          return (
                            <motion.button
                              key={card.id}
                              whileHover={{ scale: 1.01 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => handleErrorSelect(card.id)}
                              className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition ${
                                isSelected ? "border-[#cc0000] bg-red-50" : card.color
                              } hover:border-[#cc0000]`}
                            >
                              <Icon size={22} className={isSelected ? "text-[#cc0000]" : "text-gray-500"} />
                              <div className="flex-1">
                                <p className="font-bold text-sm text-gray-800">{lang === "en" ? card.label_en : card.label_tl}</p>
                                <p className="text-xs text-gray-500">{lang === "en" ? card.desc_en : card.desc_tl}</p>
                              </div>
                              {isSelected && <Check size={16} className="text-[#cc0000] flex-shrink-0" />}
                            </motion.button>
                          );
                        })}
                      </div>

                      {selectedError && !showBlock && (
                        <motion.button
                          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                          onClick={() => setStep("plan-select")}
                          className="mt-4 w-full bg-[#cc0000] hover:bg-red-700 text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition"
                        >
                          {t.proceedBtn} <ChevronRight size={16} />
                        </motion.button>
                      )}
                    </motion.div>
                  )}

                  {/* If no photo yet — show picker directly without photo */}
                  {!screenPhoto && !analyzing && !pickerVisible && (
                    <div className="mt-4 border-t border-gray-100 pt-4">
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{t.pickerTitle}</p>
                      <div className="grid grid-cols-1 gap-2">
                        {ERROR_CARDS.map((card) => {
                          const Icon = card.icon;
                          const isSelected = selectedError === card.id;
                          return (
                            <motion.button
                              key={card.id}
                              whileHover={{ scale: 1.01 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => handleErrorSelect(card.id)}
                              className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition ${
                                isSelected ? "border-[#cc0000] bg-red-50" : card.color
                              } hover:border-[#cc0000]`}
                            >
                              <Icon size={22} className={isSelected ? "text-[#cc0000]" : "text-gray-500"} />
                              <div className="flex-1">
                                <p className="font-bold text-sm text-gray-800">{lang === "en" ? card.label_en : card.label_tl}</p>
                                <p className="text-xs text-gray-500">{lang === "en" ? card.desc_en : card.desc_tl}</p>
                              </div>
                              {isSelected && <Check size={16} className="text-[#cc0000] flex-shrink-0" />}
                            </motion.button>
                          );
                        })}
                      </div>
                      {selectedError && !showBlock && (
                        <motion.button
                          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                          onClick={() => setStep("plan-select")}
                          className="mt-4 w-full bg-[#cc0000] hover:bg-red-700 text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition"
                        >
                          {t.proceedBtn} <ChevronRight size={16} />
                        </motion.button>
                      )}
                    </div>
                  )}
                </div>

                {/* ── HARD BLOCK ───────────────────────────────────────────── */}
                <AnimatePresence>
                  {showBlock && blockCard && blockCard.fixable && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={shakeBlock ? { opacity: 1, scale: 1, x: [0, -8, 8, -6, 6, -3, 3, 0] } : { opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5 }}
                      className="bg-white border-2 border-red-500 rounded-2xl shadow-lg overflow-hidden"
                    >
                      <div className="bg-[#cc0000] px-5 py-4 flex items-center gap-3">
                        <Ban size={22} className="text-white flex-shrink-0" />
                        <p className="text-white font-bold">⛔ Stop — Your Payment Will Be Wasted</p>
                      </div>
                      <div className="p-5 space-y-4">
                        <p className="text-gray-800 text-sm leading-relaxed">
                          We detected a <span className="font-bold text-[#cc0000]">{lang === "en" ? blockCard.label_en : blockCard.label_tl}</span> on your screen.
                          This is a <span className="font-bold">{selectedError === "Smartcard Error" ? "hardware problem" : "signal or dish problem"}</span> —
                          reloading will <span className="font-bold underline">NOT</span> restore your channels.
                          Once payment is sent via GCash or Maya, it <span className="font-bold">cannot be retrieved or refunded</span>.
                        </p>
                        <p className="text-gray-700 text-sm leading-relaxed">
                          {selectedError === "Unknown"
                            ? "Since we cannot identify the issue, we are redirecting you to request a technician visit for proper diagnosis."
                            : "We are redirecting you to the exact troubleshooting steps so your issue gets properly resolved."
                          }
                        </p>
                        <div className="flex gap-3 flex-wrap">
                          <motion.button
                            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            onClick={handleGoToFix}
                            className="flex-1 flex items-center justify-center gap-2 bg-[#cc0000] hover:bg-red-700 text-white font-semibold py-3 rounded-xl text-sm transition"
                          >
                            {selectedError === "Unknown" ? <Wrench size={15} /> : <Shield size={15} />}
                            {t.blockBtn}
                          </motion.button>
                          <button
                            onClick={() => { setShowBlock(false); setSelectedError(null); }}
                            className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 text-sm py-3 px-4 border border-gray-200 rounded-xl transition"
                          >
                            <ArrowLeft size={13} /> Back
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button onClick={() => setStep("channel-check")} className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 text-sm transition">
                  <ArrowLeft size={14} /> Back to Channel 1 Check
                </button>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════
                STEP 2 — PLAN SELECTION
            ════════════════════════════════════════════════════════════ */}
            {step === "plan-select" && (
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                      <Tv size={20} className="text-[#cc0000]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold tracking-[0.2em] text-[#cc0000] uppercase">{t.step2label}</p>
                      <p className="text-xs text-slate-500">{t.planSub}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {LOAD_PLANS.map((plan, i) => {
                    const Icon = plan.icon;
                    const isSelected = selectedPlan?.id === plan.id;
                    return (
                      <motion.div
                        key={plan.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="cursor-pointer"
                        onClick={() => {
                          const pd = prepaidPlans[plan.id];
                          setSelectedPlan(plan);
                          if (pd?.channels?.length) { setPlanData(pd); setShowChModal(true); setChannelCat("All"); }
                        }}
                      >
                        <div className={`rounded-2xl p-[1.5px] shadow hover:shadow-lg hover:-translate-y-1 transition ${
                          isSelected
                            ? "bg-gradient-to-br from-[#cc0000] to-rose-500"
                            : "bg-gradient-to-br from-orange-500 via-rose-400 to-pink-500"
                        }`}>
                          <div className={`rounded-[1rem] h-full px-4 py-4 relative flex flex-col justify-between ${isSelected ? "bg-red-50" : "bg-white"}`}>
                            <Icon className={`absolute right-3 top-3 h-5 w-5 ${isSelected ? "text-[#cc0000]" : "text-[#cc0000]"}`} />
                            {isSelected && <Check size={13} className="absolute left-3 top-3 text-[#cc0000] font-bold" />}
                            <div className="mt-1">
                              <p className="text-[10px] font-semibold text-[#cc0000] uppercase">{plan.name}</p>
                              <p className="text-2xl font-bold text-gray-900">₱{plan.amount}</p>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-2">{plan.desc}</p>
                            <p className="mt-1 text-[11px] font-semibold text-[#cc0000]">{t.viewCh}</p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {selectedPlan && (
                  <motion.button
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                    onClick={() => setStep("payment")}
                    className="w-full bg-[#cc0000] hover:bg-red-700 text-white font-semibold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 transition shadow-md shadow-red-100"
                  >
                    {t.selectPlan} <ChevronRight size={16} />
                  </motion.button>
                )}
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════
                STEP 3 — PAYMENT
            ════════════════════════════════════════════════════════════ */}
            {step === "payment" && (
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                      <CreditCard size={20} className="text-[#cc0000]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold tracking-[0.2em] text-[#cc0000] uppercase">{t.step3label}</p>
                      <p className="text-xs text-slate-500">{t.paySub}</p>
                    </div>
                  </div>

                  {/* Selected plan reminder */}
                  <div className="bg-gradient-to-r from-[#cc0000] to-rose-500 rounded-xl p-4 mb-5 text-white flex items-center justify-between">
                    <div>
                      <p className="text-xs opacity-80 uppercase font-semibold tracking-widest">Selected Plan</p>
                      <p className="text-xl font-extrabold">{selectedPlan?.name}</p>
                    </div>
                    <p className="text-3xl font-extrabold">₱{selectedPlan?.amount.toLocaleString()}</p>
                  </div>

                  {/* Payment Method Selection */}
                  {!payMethod && (
                    <div className="grid grid-cols-2 gap-3">
                      {(["GCash", "Maya"] as const).map((m) => (
                        <motion.button
                          key={m}
                          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                          onClick={() => setPayMethod(m)}
                          className={`rounded-2xl p-[1.5px] shadow transition ${
                            m === "GCash"
                              ? "bg-gradient-to-br from-blue-400 to-blue-600"
                              : "bg-gradient-to-br from-emerald-400 to-emerald-600"
                          }`}
                        >
                          <div className="rounded-[1rem] bg-white py-5 flex flex-col items-center gap-2">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-sm ${m === "GCash" ? "bg-blue-600" : "bg-emerald-600"}`}>
                              {m === "GCash" ? "G" : "M"}
                            </div>
                            <span className={`font-bold ${m === "GCash" ? "text-blue-600" : "text-emerald-600"}`}>{m}</span>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {/* QR + Details */}
                  {payMethod && selectedPlan && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                      <div className={`rounded-xl p-4 ${payMethod === "GCash" ? "bg-blue-600" : "bg-emerald-600"} flex items-center justify-between`}>
                        <div>
                          <p className="text-white/70 text-xs font-medium">Paying via</p>
                          <p className="text-white font-bold text-lg">{payMethod}</p>
                        </div>
                        <button onClick={() => setPayMethod(null)} className="text-white/70 hover:text-white">
                          <X size={18} />
                        </button>
                      </div>

                      {/* Amount */}
                      <div className={`rounded-xl p-4 text-center border ${payMethod === "GCash" ? "bg-blue-50 border-blue-200" : "bg-emerald-50 border-emerald-200"}`}>
                        <p className={`text-xs font-medium mb-1 ${payMethod === "GCash" ? "text-blue-600" : "text-emerald-600"}`}>Amount to Pay</p>
                        <p className={`text-4xl font-bold ${payMethod === "GCash" ? "text-blue-700" : "text-emerald-700"}`}>₱{selectedPlan.amount.toLocaleString()}</p>
                        <p className={`text-xs mt-1 ${payMethod === "GCash" ? "text-blue-500" : "text-emerald-500"}`}>Cignal TV Prepaid — {selectedPlan.name}</p>
                      </div>

                      {/* QR */}
                      <div className="flex flex-col items-center">
                        <div className="bg-white border-4 border-gray-100 rounded-2xl p-4 shadow-inner">
                          <QRCodeSVG value={qrData} size={160} bgColor="#ffffff" fgColor="#111111" level="M" />
                        </div>
                        <p className="text-xs text-gray-400 mt-2">Scan with {payMethod} app</p>
                      </div>

                      {/* Account Details */}
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Account Details</p>
                        <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                          <div>
                            <p className="text-xs text-gray-400">Account Name</p>
                            <p className="text-sm font-bold text-gray-800">Manuel D. Descallar</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                          <div>
                            <p className="text-xs text-gray-400">{payMethod} Number</p>
                            <p className="text-sm font-bold text-gray-800 tracking-widest">{PAYMENT.number}</p>
                          </div>
                          <button onClick={copyNumber} className="p-1.5 rounded-lg text-gray-400 hover:text-[#cc0000] hover:bg-red-50 transition">
                            {copied ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 text-center">{t.payNote}</p>

                      <motion.button
                        whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                        onClick={() => setStep("submit-receipt")}
                        className="w-full bg-[#cc0000] hover:bg-red-700 text-white font-semibold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 transition shadow-md shadow-red-100"
                      >
                        <Zap size={15} /> {t.paidBtn}
                      </motion.button>
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════
                STEP 4 — SUBMIT RECEIPT
            ════════════════════════════════════════════════════════════ */}
            {step === "submit-receipt" && (
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                      <ReceiptText size={20} className="text-[#cc0000]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold tracking-[0.2em] text-[#cc0000] uppercase">{t.step4label}</p>
                      <p className="text-xs text-slate-500">{t.receiptSub}</p>
                    </div>
                  </div>

                  {/* Receipt Upload */}
                  {!receiptPhoto ? (
                    <motion.div
                      className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center gap-3 transition cursor-pointer ${
                        readingReceipt ? "border-[#cc0000] bg-red-50 animate-pulse" : "border-gray-200 bg-gray-50 hover:border-[#cc0000] hover:bg-red-50"
                      }`}
                      onClick={() => receiptRef.current?.click()}
                    >
                      <ReceiptText size={36} className="text-gray-300" />
                      <p className="text-sm text-gray-500 font-medium">Upload your {payMethod} receipt screenshot</p>
                      <p className="text-xs text-gray-400">{t.receiptNote}</p>
                      <button className="bg-[#cc0000] hover:bg-red-700 text-white text-sm font-semibold px-5 py-2 rounded-xl transition">
                        {t.uploadBtn}
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                      <div className="relative">
                        <img src={receiptPhoto} alt="Receipt" className="w-full max-h-52 object-cover rounded-xl border border-gray-200" />
                        <button
                          onClick={() => { setReceiptPhoto(null); setRefNo(""); }}
                          className="absolute top-2 right-2 bg-white rounded-full p-1 shadow text-gray-500 hover:text-red-600"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      {readingReceipt && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl p-3">
                          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-5 h-5 rounded-full border-2 border-gray-200 border-t-[#cc0000] flex-shrink-0" />
                          <p className="text-xs text-[#cc0000] font-medium">{t.readingReceipt}</p>
                        </motion.div>
                      )}
                    </motion.div>
                  )}

                  <input ref={receiptRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleReceiptPhoto(e.target.files[0])} />

                  {/* Reference Number */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider block mb-2">{t.refLabel}</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={refNo}
                        onChange={(e) => setRefNo(e.target.value)}
                        placeholder={t.refPlaceholder}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#cc0000] focus:ring-1 focus:ring-red-100 font-mono"
                      />
                      {refNo && <CheckCircle2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">You can type or correct this number manually</p>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                    disabled={!refNo.trim() || submitting}
                    onClick={handleSubmit}
                    className="w-full bg-[#cc0000] hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 transition shadow-md shadow-red-100"
                  >
                    {submitting ? (
                      <>
                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white" />
                        Submitting...
                      </>
                    ) : (
                      <>{t.submitBtn} <ChevronRight size={16} /></>
                    )}
                  </motion.button>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════
                SUCCESS
            ════════════════════════════════════════════════════════════ */}
            {step === "success" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center space-y-5"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 18 }}
                  className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto"
                >
                  <CheckCircle2 size={44} className="text-green-500" />
                </motion.div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{t.successTitle}</h2>
                  <p className="text-slate-500 text-sm mt-2 max-w-xs mx-auto">{t.successMsg}</p>
                </div>

                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-left space-y-2">
                  {[
                    ["Plan",           selectedPlan?.name ?? "—"],
                    ["Amount",         `₱${selectedPlan?.amount.toLocaleString() ?? "—"}`],
                    ["Payment Method", payMethod ?? "—"],
                    ["Reference No.",  refNo],
                    ["Status",         "Received"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span className="text-gray-500">{k}</span>
                      <span className="font-semibold text-gray-800">{v}</span>
                    </div>
                  ))}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => navigate("/user")}
                  className="w-full bg-[#cc0000] hover:bg-red-700 text-white font-semibold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 transition"
                >
                  {t.dashBtn} <ChevronRight size={16} />
                </motion.button>
              </motion.div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── WARNING MODAL ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showWarn && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.88, opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
            >
              <div className="bg-amber-500 px-6 py-5 flex items-center gap-3">
                <AlertTriangle size={24} className="text-white" />
                <p className="text-white font-bold">{t.warnTitle}</p>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-gray-700 text-sm leading-relaxed">{t.warnMsg}</p>
                <motion.button
                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                  onClick={() => { setShowWarn(false); setStep("plan-select"); }}
                  className="w-full bg-[#cc0000] hover:bg-red-700 text-white font-semibold py-3 rounded-xl text-sm transition flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={16} /> {t.warnProceed}
                </motion.button>
                <button
                  onClick={() => setShowWarn(false)}
                  className="w-full border border-gray-200 text-gray-600 hover:text-gray-800 font-semibold py-3 rounded-xl text-sm transition"
                >
                  {t.warnBack}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── CHANNEL MODAL ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showChModal && planData && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[999] p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
              className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl relative overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#cc0000]">{planData.name} — Included Channels</h2>
                  <p className="text-xs text-slate-500">{planData.channels.length} channels total</p>
                </div>
                <button onClick={() => setShowChModal(false)} className="text-gray-400 hover:text-gray-700 p-1">
                  <X size={20} />
                </button>
              </div>

              <div className="p-5">
                <div className="flex flex-wrap gap-2 mb-4">
                  {CHANNEL_CATS.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setChannelCat(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                        channelCat === cat
                          ? "bg-[#cc0000] text-white border-[#cc0000]"
                          : "bg-white text-[#cc0000] border-[#cc0000]/40 hover:bg-[#cc0000]/10"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
                  {filteredChannels.map((ch, i) => (
                    <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-sm p-3 hover:-translate-y-[2px] hover:shadow-md transition">
                      <p className="text-sm font-bold">{ch.name}</p>
                      <p className="text-[11px] text-gray-500">{ch.category}</p>
                    </div>
                  ))}
                  {filteredChannels.length === 0 && <p className="col-span-full text-center text-sm text-gray-400 py-6">No channels found.</p>}
                </div>
                <motion.button
                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                  onClick={() => setShowChModal(false)}
                  className="mt-4 w-full bg-[#cc0000] hover:bg-red-700 text-white font-semibold py-3 rounded-xl text-sm transition"
                >
                  Select {planData.name} — ₱{selectedPlan?.amount} →
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
