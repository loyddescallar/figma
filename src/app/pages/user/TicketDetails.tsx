import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Send, Paperclip, Flag, Clock, Loader, CheckCircle2 } from "lucide-react";
import { useAppStore, type TicketStatus } from "../../data/store";

const STATUS_STYLE: Record<TicketStatus, string> = {
  "Received":     "bg-red-100 text-red-700",
  "Under Review": "bg-amber-100 text-amber-700",
  "Attending":    "bg-blue-100 text-blue-700",
  "Completed":    "bg-green-100 text-green-700",
};

const STATUS_ICON: Record<TicketStatus, React.ElementType> = {
  "Received":     Flag,
  "Under Review": Clock,
  "Attending":    Loader,
  "Completed":    CheckCircle2,
};

export function TicketDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tickets, ticketMessages, addTicketMessage } = useAppStore();

  const ticketId = Number(id);
  const ticket   = tickets.find(t => t.id === ticketId);
  const messages = ticketMessages[ticketId] || [];

  const [newMessage,  setNewMessage]  = useState("");
  const [adminTyping, setAdminTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    addTicketMessage(ticketId, {
      sender_role: "user",
      message: newMessage.trim(),
      created_at: new Date().toISOString(),
    });
    setNewMessage("");
    // Simulate admin reply for active tickets
    if (ticket?.status !== "Completed") {
      setAdminTyping(true);
      setTimeout(() => {
        setAdminTyping(false);
        addTicketMessage(ticketId, {
          sender_role: "admin",
          message: "Thank you for your message. Our support team will get back to you shortly.",
          created_at: new Date().toISOString(),
        });
      }, 2000);
    }
  };

  if (!ticket) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center text-slate-600">
        <p className="mb-4">Ticket not found.</p>
        <button onClick={() => navigate(-1)} className="px-4 py-2 rounded bg-[#cc0000] text-white text-sm font-semibold">Go Back</button>
      </div>
    );
  }

  const isClosed = ticket.status === "Completed";
  const StatusIcon = STATUS_ICON[ticket.status];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase text-[#cc0000] font-semibold tracking-[0.2em]">Ticket #{ticket.id}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{ticket.subject}</h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Category: <span className="font-semibold text-slate-800">{ticket.category}</span>
              {" "}• Location: <span className="font-semibold text-slate-800">{ticket.location}</span>
              {" "}• {new Date(ticket.created_at).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${STATUS_STYLE[ticket.status]}`}>
              <StatusIcon size={11} />
              {ticket.status}
            </span>
            <button onClick={() => navigate(-1)} className="px-3 py-1.5 rounded-full border border-slate-300 text-xs sm:text-sm text-slate-700 hover:bg-slate-100 transition">
              ← Back
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-[2px] bg-[#cc0000] opacity-60" />

        {/* Chat card */}
        <section className="bg-white rounded-2xl shadow-md border border-slate-200 p-4 sm:p-5 flex flex-col h-[70vh] max-h-[620px]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-800">Conversation</h2>
            {isClosed && (
              <span className="text-[11px] text-slate-500">
                This ticket is <span className="font-semibold">completed</span>.
              </span>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {messages.length === 0 && (
              <p className="text-xs text-slate-500">No messages yet. Start the conversation below.</p>
            )}
            {messages.map((msg) => {
              const isMine = msg.sender_role === "user";
              return (
                <div key={msg.id} className={`flex w-full ${isMine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-xs sm:text-sm shadow-md ${
                    isMine ? "bg-[#cc0000] text-white rounded-br-none" : "bg-slate-200 text-slate-900 rounded-bl-none"
                  }`}>
                    <p className="whitespace-pre-wrap break-words leading-snug">{msg.message}</p>
                    <p className={`mt-1 text-[10px] ${isMine ? "text-red-100" : "text-slate-500"}`}>
                      {new Date(msg.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
            {adminTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-200 rounded-2xl rounded-bl-none px-4 py-3">
                  <div className="flex gap-1 items-center">
                    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    <span className="text-[10px] text-slate-500 ml-2">Admin is typing...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          {!isClosed ? (
            <form onSubmit={handleSend} className="mt-3 pt-3 border-t border-slate-200 flex items-center gap-2">
              <button type="button" className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-700 bg-white hover:bg-slate-100 transition">
                <Paperclip size={14} className="inline mr-1" />Attach
              </button>
              <textarea
                className="flex-1 text-xs sm:text-sm border border-slate-300 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-[#cc0000]/60"
                rows={2}
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(e as unknown as React.FormEvent); }
                }}
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow ${
                  !newMessage.trim() ? "bg-slate-300 text-slate-600 cursor-not-allowed" : "bg-[#cc0000] text-white hover:bg-red-700"
                } transition-colors`}
              >
                <Send size={14} className="inline" />
              </button>
            </form>
          ) : (
            <div className="mt-3 pt-3 border-t border-slate-200 text-center">
              <p className="text-xs text-slate-400">This ticket is completed — replies are disabled.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
