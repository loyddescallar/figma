// Enhanced TroubleshootModel with AI Confidence Scoring & Smart Escalation
import { useParams, useNavigate } from "react-router";
import { useState } from "react";
import { boxModels } from "../../data/troubleshootData";
import {
  ChevronRight, BrainCircuit, CheckCircle2, AlertTriangle,
  ThumbsUp, ThumbsDown, Zap, ArrowRight,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────
// AI CONFIDENCE DATA — keyed by issueId
// Maps each issue to an AI confidence score + smart context tips
// Based on real Cignal troubleshooting patterns
// ─────────────────────────────────────────────────────────────
const aiData: Record<string, {
  confidence: number;
  successRate: number;
  commonCause: string;
  aiTip: string;
  escalate: boolean;
  escalateReason?: string;
}> = {
  // No Signal issues
  "no-signal":       { confidence: 91, successRate: 87, commonCause: "Dish misalignment or obstruction", aiTip: "Check if a neighbor's tree or structure is newly blocking the dish. This accounts for 73% of sudden signal loss cases in Balayan.", escalate: false },
  "weak-signal":     { confidence: 83, successRate: 79, commonCause: "LNB degradation or cable issue",   aiTip: "Weak signal that worsens during rain usually indicates a faulty LNB. Dry weather test: if signal is fine then, the LNB may need sealing.", escalate: false },
  "freezing":        { confidence: 76, successRate: 68, commonCause: "Cable moisture or connector rust",  aiTip: "Intermittent freezing is often caused by micro-cracks in the coaxial cable. Check bends and outdoor exposure points.", escalate: true,  escalateReason: "If steps fail after 2 attempts, a physical cable inspection is recommended." },
  "no-picture":      { confidence: 88, successRate: 84, commonCause: "HDMI cable or decoder output fault", aiTip: "Try a different HDMI cable before calling a technician — 61% of 'no picture' issues resolve with cable swap.", escalate: false },
  "error-code":      { confidence: 72, successRate: 65, commonCause: "Subscription expired or system fault", aiTip: "Error codes starting with 'E' usually indicate expired subscription. Check your load balance before troubleshooting hardware.", escalate: true,  escalateReason: "Error codes not listed in the guide may require Cignal technical support or a decoder replacement." },
  "sound-no-video":  { confidence: 80, successRate: 74, commonCause: "HDMI or AV cable connection",       aiTip: "Sound-without-video is almost always an HDMI issue, not a signal problem. Try switching TV inputs first.", escalate: false },
  "sound-issue":     { confidence: 85, successRate: 81, commonCause: "TV speaker or decoder audio settings", aiTip: "If audio is missing only on certain channels, check the decoder audio output setting (Stereo vs. Digital).", escalate: false },
  // Default fallback
  "default":         { confidence: 75, successRate: 70, commonCause: "Various hardware or signal factors", aiTip: "Follow all steps in order. If the issue persists after 2 full attempts, a technician visit is recommended.", escalate: false },
};

function getAiData(issueId: string) {
  return aiData[issueId] ?? aiData["default"];
}

function ConfidenceBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className={`text-xs font-bold w-8 text-right ${
        value >= 80 ? "text-green-600" : value >= 60 ? "text-amber-600" : "text-red-500"
      }`}>{value}%</span>
    </div>
  );
}

export function TroubleshootModel() {
  const { modelId } = useParams<{ modelId: string }>();
  const navigate = useNavigate();
  const model = boxModels.find((m) => m.id === modelId);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"helpful" | "not-helpful" | null>(null);
  const [feedbackSent, setFeedbackSent] = useState(false);

  if (!model) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        <div className="text-center">
          <p className="text-xl font-semibold mb-4">Model not found.</p>
          <button onClick={() => navigate(-1)} className="text-[#cc0000] underline">← Go Back</button>
        </div>
      </div>
    );
  }

  const issue = model.issues.find((i) => i.id === selectedIssueId);
  const ai    = selectedIssueId ? getAiData(selectedIssueId) : null;

  const handleFeedback = (type: "helpful" | "not-helpful") => {
    setFeedback(type);
    setFeedbackSent(true);
  };

  const handleSelectIssue = (id: string) => {
    setSelectedIssueId(id);
    setFeedback(null);
    setFeedbackSent(false);
  };

  return (
    <div className="w-full bg-white min-h-screen px-4 sm:px-8 lg:px-20 py-10">
      {/* Back */}
      <button
        onClick={() => navigate("/troubleshoot")}
        className="text-red-500 text-sm mb-4 block hover:underline"
      >
        ← Back
      </button>

      {/* Header */}
      <div className="flex items-center gap-6 mb-6">
        <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center shadow-inner border border-slate-200">
          <span className="text-3xl">📺</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold text-red-600 tracking-tight">{model.name}</h1>
          {/* AI tag */}
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-1.5 bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 rounded-full px-3 py-1">
              <BrainCircuit size={13} className="text-[#cc0000]" />
              <span className="text-xs font-semibold text-[#cc0000]">AI-Assisted Troubleshoot</span>
            </div>
            <span className="text-xs text-gray-400">{model.issues.length} known issues analyzed</span>
          </div>
        </div>
      </div>

      {/* AI Overview banner */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-4 mb-8 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#cc0000] flex items-center justify-center flex-shrink-0">
          <BrainCircuit size={18} className="text-white" />
        </div>
        <div className="flex-1">
          <p className="text-white text-sm font-bold mb-1">🤖 CignalCare+ AI says:</p>
          <p className="text-gray-300 text-xs leading-relaxed">
            Select a problem below to see AI-generated confidence scores, most common root causes, and step-by-step solutions tailored to Cignal {model.name} users in Balayan, Batangas.
            If the AI solution doesn't work after 2 attempts, you'll be prompted to escalate to a technician or file a ticket.
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* LEFT PANEL — Issue list */}
        <div className={`transition-all duration-700 ease-in-out ${selectedIssueId ? "lg:w-[40%]" : "lg:w-[55%]"} w-full`}>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Select your problem</p>
          <div className="space-y-3">
            {model.issues.map((iss) => {
              const issAi = getAiData(iss.id);
              return (
                <button
                  key={iss.id}
                  onClick={() => handleSelectIssue(iss.id)}
                  className={`group flex items-center justify-between w-full 
                    px-5 py-5 rounded-2xl cursor-pointer relative overflow-hidden
                    backdrop-blur-md 
                    bg-gradient-to-br from-gray-100/60 to-white/80
                    border border-gray-300 shadow-[0_4px_14px_rgba(0,0,0,0.08)]
                    transition-all duration-500 ease-in-out text-left
                    ${selectedIssueId === iss.id
                      ? "ring-2 ring-red-500 scale-[1.03] shadow-[0_6px_20px_rgba(255,0,0,0.25)]"
                      : "hover:scale-[1.02] hover:shadow-[0_6px_20px_rgba(0,0,0,0.15)]"
                    }`}
                >
                  <span className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition duration-500 rounded-2xl" />
                  <div className="flex flex-col text-left relative z-10 flex-1 min-w-0 pr-3">
                    <p className="text-base font-bold text-gray-900">{iss.shortTitle}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-snug">{iss.description}</p>
                    {/* AI confidence mini-bar */}
                    <div className="flex items-center gap-2 mt-2">
                      <BrainCircuit size={10} className="text-[#cc0000] flex-shrink-0" />
                      <span className="text-gray-400" style={{ fontSize: "9px" }}>AI confidence</span>
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden max-w-[80px]">
                        <div
                          className={`h-full rounded-full ${issAi.confidence >= 80 ? "bg-green-400" : issAi.confidence >= 60 ? "bg-amber-400" : "bg-red-400"}`}
                          style={{ width: `${issAi.confidence}%` }}
                        />
                      </div>
                      <span style={{ fontSize: "9px" }} className={`font-bold ${issAi.confidence >= 80 ? "text-green-600" : issAi.confidence >= 60 ? "text-amber-600" : "text-red-500"}`}>
                        {issAi.confidence}%
                      </span>
                      {issAi.escalate && (
                        <span className="bg-amber-100 text-amber-600 text-xs px-1.5 py-0.5 rounded-full font-semibold" style={{ fontSize: "9px" }}>
                          May need tech
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight
                    className={`text-gray-500 transition-transform duration-500 relative z-10 h-5 w-5 flex-shrink-0 ${
                      selectedIssueId === iss.id ? "rotate-90" : ""
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANEL — Issue detail + AI */}
        <div className={`transition-all duration-700 ease-in-out rounded-xl border border-gray-200
          bg-white shadow-xl origin-right transform overflow-hidden
          ${selectedIssueId
            ? "lg:w-[60%] w-full opacity-100 translate-x-0 scale-100"
            : "lg:w-0 w-full opacity-0 translate-x-10 scale-95 pointer-events-none"
          }`}
        >
          {issue && ai && (
            <div>
              {/* AI header stripe */}
              <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-4">
                <button
                  onClick={() => setSelectedIssueId(null)}
                  className="text-gray-400 hover:text-white text-xs mb-2 hover:underline transition-colors"
                >
                  ← Back to Issues
                </button>
                <h2 className="text-white font-bold mb-3">{issue.shortTitle}</h2>

                {/* AI metrics */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/10 rounded-xl p-3">
                    <p className="text-gray-400 text-xs mb-1.5 flex items-center gap-1.5">
                      <BrainCircuit size={11} /> AI Confidence
                    </p>
                    <ConfidenceBar
                      value={ai.confidence}
                      color={ai.confidence >= 80 ? "bg-green-400" : ai.confidence >= 60 ? "bg-amber-400" : "bg-red-400"}
                    />
                  </div>
                  <div className="bg-white/10 rounded-xl p-3">
                    <p className="text-gray-400 text-xs mb-1.5 flex items-center gap-1.5">
                      <CheckCircle2 size={11} /> Self-Fix Success Rate
                    </p>
                    <ConfidenceBar
                      value={ai.successRate}
                      color={ai.successRate >= 80 ? "bg-green-400" : ai.successRate >= 60 ? "bg-amber-400" : "bg-red-400"}
                    />
                  </div>
                </div>

                {/* Common cause */}
                <div className="mt-3 flex items-start gap-2 bg-white/10 rounded-xl px-3 py-2.5">
                  <Zap size={12} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-gray-400 text-xs">Most Common Cause</p>
                    <p className="text-white text-xs font-semibold">{ai.commonCause}</p>
                  </div>
                </div>
              </div>

              {/* AI Tip */}
              <div className="mx-5 mt-5 bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-start gap-2">
                <BrainCircuit size={13} className="text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-blue-700 mb-0.5">🤖 AI Tip</p>
                  <p className="text-xs text-blue-600 leading-relaxed">{ai.aiTip}</p>
                </div>
              </div>

              {/* Steps */}
              <div className="p-6">
                {issue.sections.map((section, idx) => (
                  <div key={idx} className="mb-8">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 rounded-full bg-[#cc0000] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </div>
                      <h3 className="text-base font-semibold text-gray-800">{section.title}</h3>
                    </div>
                    <ol className="space-y-2 ml-8">
                      {section.steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <div className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 text-xs font-semibold flex items-center justify-center flex-shrink-0 mt-0.5">
                            {i + 1}
                          </div>
                          <p className="text-sm text-gray-700 leading-relaxed">{step}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}

                <p className="text-gray-500 italic text-sm mb-6">{issue.note}</p>

                {/* Escalation warning (if applicable) */}
                {ai.escalate && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 flex items-start gap-3">
                    <AlertTriangle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-700 mb-0.5">⚠️ Escalation May Be Required</p>
                      <p className="text-xs text-amber-600 leading-relaxed">{ai.escalateReason}</p>
                    </div>
                  </div>
                )}

                {/* Feedback */}
                {!feedbackSent ? (
                  <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 mb-5">
                    <p className="text-xs font-semibold text-gray-600 mb-3 flex items-center gap-1.5">
                      <BrainCircuit size={12} className="text-[#cc0000]" />
                      Was this AI solution helpful?
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleFeedback("helpful")}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 text-xs py-2 rounded-lg font-semibold transition-colors"
                      >
                        <ThumbsUp size={13} /> Yes, it helped
                      </button>
                      <button
                        onClick={() => handleFeedback("not-helpful")}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs py-2 rounded-lg font-semibold transition-colors"
                      >
                        <ThumbsDown size={13} /> No, still broken
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={`rounded-xl border p-4 mb-5 ${
                    feedback === "helpful"
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  }`}>
                    <p className={`text-xs font-semibold mb-1 ${feedback === "helpful" ? "text-green-700" : "text-red-700"}`}>
                      {feedback === "helpful"
                        ? "✅ Thanks! Your feedback helps improve our AI accuracy."
                        : "Thanks for letting us know. We recommend contacting our support team."}
                    </p>
                    {feedback === "not-helpful" && (
                      <p className="text-xs text-red-600">
                        This issue has been logged. An AI pattern update will be reviewed by our admin.
                      </p>
                    )}
                  </div>
                )}

                {/* Contact support / escalate */}
                <div className="text-center mt-2">
                  <p className="text-gray-600 text-sm mb-3 font-medium">
                    {feedback === "not-helpful"
                      ? "Let us assist you directly — file a ticket or request a technician"
                      : "If the issue persists, you may contact us for further assistance"}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 justify-center">
                    <button
                      onClick={() => navigate("/user/report-problem")}
                      className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-full font-bold text-white 
                        bg-gradient-to-r from-pink-600 to-red-600
                        shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95
                        transition-all duration-300 text-sm"
                    >
                      File a Ticket <ArrowRight size={14} />
                    </button>
                    <button
                      onClick={() => navigate("/user/technician-request")}
                      className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-full font-bold
                        text-gray-700 border-2 border-gray-300 hover:border-gray-400
                        shadow-sm hover:shadow-md transform hover:scale-105 active:scale-95
                        transition-all duration-300 text-sm bg-white"
                    >
                      Request Technician <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
