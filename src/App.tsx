import { useEffect, useRef, useState } from 'react';
import { createConversation, streamMessage } from './api';

type Msg = { role: 'user' | 'assistant'; content: string };

export default function App() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const convoId = useRef<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;

    setBusy(true);
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: text }, { role: 'assistant', content: '' }]);

    try {
      if (!convoId.current) {
        convoId.current = (await createConversation()).id;
      }
      await streamMessage(convoId.current, text, (chunk) => {
        // append the chunk to the last (assistant) message
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = {
            role: 'assistant',
            content: copy[copy.length - 1].content + chunk,
          };
          return copy;
        });
      });
    } catch (err) {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: 'assistant', content: `⚠️ ${(err as Error).message}` };
        return copy;
      });
    } finally {
      setBusy(false);
    }
  };

  const newChat = () => {
    convoId.current = null;
    setMessages([]);
  };

  return (
    <div className="app">
      <header className="bar">
        <div className="brand">
          <span className="avatar">
            <img src="/doge.png" alt="Spagett" />
          </span>
          <span className="brand-text">
            <span className="brand-name">Spagett</span>
            <span className="brand-sub">your very good AI boy</span>
          </span>
        </div>
        <button className="ghost" onClick={newChat}>New chat</button>
      </header>

      <div className="messages">
        {messages.length === 0 && (
          <div className="empty">
            <img className="empty-doge" src="/doge.png" alt="doge" />
            <div className="empty-title">much chat. very memory. wow.</div>
            <div className="empty-sub">Ask Spagett anything — it remembers the whole conversation.</div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className="bubble">
              {m.content ||
                (busy && i === messages.length - 1 ? (
                  <span className="dots"><i /><i /><i /></span>
                ) : (
                  ''
                ))}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form className="composer" onSubmit={send}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send(e);
            }
          }}
          placeholder="Message Spagett…   (Enter to send, Shift+Enter for newline)"
          rows={1}
        />
        <button type="submit" disabled={busy || !input.trim()}>
          {busy ? '…' : 'Send'}
        </button>
      </form>
    </div>
  );
}
