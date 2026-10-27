import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, ShieldAlert, TrendingUp, Zap } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import type { PageKey } from '@/components/layout/Sidebar';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const suggestions = [
  { icon: ShieldAlert, text: 'Summarise the latest critical alerts' },
  { icon: TrendingUp, text: 'What is the alert trend this week?' },
  { icon: Zap, text: 'Which endpoints need immediate attention?' },
];

const initialMessages: Message[] = [
  {
    role: 'assistant',
    content: "Hello Amelia. I'm your AI security assistant. I can help you analyse alerts, investigate threats, and respond to incidents across your 12 managed endpoints. How can I help you today?",
  },
];

export default function AIAssistant({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const send = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    setTimeout(() => {
      const responses: Record<string, string> = {
        'Summarise the latest critical alerts': 'There are 4 critical alerts open. The most urgent is ALR-2041 on FIN-WS-014 — ransomware behaviour detected 2 minutes ago. I recommend isolating this endpoint immediately. The remaining critical alerts involve suspicious PowerShell execution on HR-WS-007 and unauthorised registry modifications on OPS-WS-002.',
        'What is the alert trend this week?': 'Alert volume has been rising over the past 7 days. Critical alerts peaked at 5 on 18 Oct and currently sit at 4. High-severity alerts trended upward from 4 to 5. Medium and low alerts dropped sharply on 19 Oct, suggesting recent mitigations are taking effect.',
        'Which endpoints need immediate attention?': 'Three endpoints require urgent action:\n\n1. FIN-WS-014 — Critical status, 3 open alerts, ransomware detected. Recommend immediate isolation.\n2. SALES-WS-011 — Agent offline for 47 minutes, 3 open alerts. Check network connectivity.\n3. HR-WS-007 — Warning status, suspicious PowerShell activity. Investigation in progress.',
      };

      const match = Object.entries(responses).find(([key]) => text.toLowerCase().includes(key.toLowerCase().slice(0, 20)));
      const reply: Message = {
        role: 'assistant',
        content: match ? match[1] : "I can help with that. Based on your current environment, I'd recommend reviewing the Response Centre for any pending actions. Would you like me to pull up the details?",
      };
      setMessages((prev) => [...prev, reply]);
    }, 600);
  };

  return (
    <Layout
      active="ai-assistant"
      onNavigate={onNavigate}
      title="AI Assistant"
      subtitle="Intelligent threat analysis and response guidance."
    >
      <div className="mx-auto flex h-[calc(100vh-180px)] max-w-3xl flex-col">
        {/* Chat area */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto scrollbar-thin rounded-xl border border-navy-200 bg-white p-6 shadow-card">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                msg.role === 'user' ? 'bg-aisec-600 text-xs font-bold text-white' : 'bg-aisec-100 text-aisec-600'
              }`}>
                {msg.role === 'user' ? 'AR' : <Bot size={16} />}
              </div>
              <div className={`rounded-2xl px-4 py-3 text-sm ${
                msg.role === 'user'
                  ? 'bg-aisec-600 text-white'
                  : 'bg-navy-50 text-navy-800'
              }`}>
                <p className="whitespace-pre-line leading-relaxed">{msg.content}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {suggestions.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.text}
                  onClick={() => send(s.text)}
                  className="flex items-center gap-3 rounded-xl border border-navy-200 bg-white px-4 py-3 text-left text-sm text-navy-700 shadow-card transition-all hover:border-aisec-300 hover:shadow-card-hover"
                >
                  <Icon size={18} className="text-aisec-500" />
                  <span>{s.text}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Input */}
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-navy-200 bg-white p-2 shadow-card">
          <Sparkles size={18} className="ml-2 flex-shrink-0 text-aisec-400" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send(input)}
            placeholder="Ask about threats, alerts, or endpoints…"
            className="flex-1 bg-transparent text-sm text-navy-700 placeholder:text-navy-300 focus:outline-none"
          />
          <button
            onClick={() => send(input)}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-aisec-600 text-white transition-colors hover:bg-aisec-700"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </Layout>
  );
}
