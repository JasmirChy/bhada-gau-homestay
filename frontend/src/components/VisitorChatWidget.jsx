import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import api from "../api/client";

function getSessionToken() {
  let token = localStorage.getItem("bhada_visitor_token");
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem("bhada_visitor_token", token);
  }
  return token;
}

export default function VisitorChatWidget({ isOpen, setIsOpen }) {
  const [messages, setMessages] = useState([]);
  const [visitorName, setVisitorName] = useState(() => localStorage.getItem("bhada_visitor_name") || "");
  const [visitorContact, setVisitorContact] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const token = getSessionToken();

  const fetchThread = async () => {
    try {
      const { data } = await api.get(`/chat/thread/${token}/`);
      setMessages(data);
    } catch {
      // ignore offline polling errors
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    fetchThread();
    const interval = setInterval(fetchThread, 5000);
    return () => clearInterval(interval);
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!body.trim() || sending) return;
    setSending(true);
    try {
      if (visitorName.trim()) {
        localStorage.setItem("bhada_visitor_name", visitorName.trim());
      }
      await api.post("/chat/send/", {
        session_token: token,
        visitor_name: visitorName.trim() || "Guest Traveler",
        visitor_contact: visitorContact.trim(),
        body: body.trim(),
      });
      setBody("");
      await fetchThread();
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#14281D] px-4 py-3 text-sm font-medium text-[#FAF5EC] shadow-lg transition hover:bg-[#1E3B2B] active:scale-95"
        >
          <MessageCircle size={18} />
          Chat with Host
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-[#14281D]/15 bg-[#FAF5EC] shadow-2xl">
          <div className="flex items-center justify-between bg-[#14281D] px-4 py-3 text-[#FAF5EC]">
            <div>
              <p className="font-serif-editorial text-sm font-bold">Bhada Gau Host Desk</p>
              <p className="text-[11px] text-[#FAF5EC]/75">Ask about homestay rooms, dances & directions</p>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} className="rounded-lg p-1 hover:bg-white/10">
              <X size={18} />
            </button>
          </div>

          <div className="max-h-72 min-h-[220px] space-y-2.5 overflow-y-auto p-3.5 text-sm">
            {messages.length === 0 && (
              <p className="rounded-xl bg-white p-3 text-xs leading-relaxed text-[#5C5346] border border-[#14281D]/10">
                Ram-Ram! Send a message to the Bhada Gau Homestay Management Committee. We reply right here.
              </p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                  m.sender === "visitor"
                    ? "ml-auto bg-[#B45309] text-white"
                    : "mr-auto border border-[#14281D]/10 bg-white text-[#14281D]"
                }`}
              >
                <p>{m.body}</p>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSend} className="space-y-2 border-t border-[#14281D]/10 bg-white p-3">
            {messages.length === 0 && (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Your name"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  className="rounded-lg border border-[#14281D]/15 px-2.5 py-1.5 text-xs outline-none focus:border-[#B45309]"
                />
                <input
                  type="text"
                  placeholder="Phone / Email (opt.)"
                  value={visitorContact}
                  onChange={(e) => setVisitorContact(e.target.value)}
                  className="rounded-lg border border-[#14281D]/15 px-2.5 py-1.5 text-xs outline-none focus:border-[#B45309]"
                />
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Write a message..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="flex-1 rounded-xl border border-[#14281D]/15 bg-[#FAF5EC]/60 px-3 py-2 text-xs outline-none focus:border-[#B45309]"
                required
              />
              <button
                type="submit"
                disabled={sending}
                className="rounded-xl bg-[#B45309] p-2 text-white transition hover:bg-[#92400E] disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
