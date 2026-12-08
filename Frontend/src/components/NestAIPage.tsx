"use client";

import {useEffect, useRef, useState} from "react";
import Icon from "./Icons";
import {api} from "@/lib/api";

type Message = {id: number; role: "user" | "assistant"; content: string; created_at?: string};
type Thread = {id: number; title: string; created_at: string};
type ChatResult = {conversation_id: number; reply: string; provider: string};
const prompts = [
  "Where did most of my money go this month?",
  "How can I plan around my monthly spending?",
  "Help me build a realistic savings plan.",
  "Summarize my balances and financial goals.",
];

export default function NestAIPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [conversation, setConversation] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState("");
  const [threads, setThreads] = useState<Thread[]>([]);
  const [threadError, setThreadError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  async function refreshThreads() {
    try {setThreads(await api<Thread[]>("/ai/conversations"))}
    catch {setThreadError("Could not refresh saved conversations.")}
  }
  useEffect(() => {void refreshThreads()}, []);
  useEffect(() => {
    endRef.current?.scrollIntoView({behavior: "smooth", block: "end"});
  }, [messages, busy]);

  async function openThread(id: number) {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const detail = await api<{id: number; messages: Message[]}>(`/ai/conversations/${id}`);
      setConversation(id);
      setMessages(detail.messages);
      setProvider("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not open this conversation.");
    } finally {setBusy(false)}
  }

  async function deleteThread(id: number) {
    if (busy || !window.confirm("Delete this conversation and its history?")) return;
    setThreadError("");
    try {
      await api(`/ai/conversations/${id}`, {method: "DELETE"});
      if (conversation === id) {
        setMessages([]);
        setConversation(null);
        setProvider("");
      }
      await refreshThreads();
    } catch (reason) {
      setThreadError(reason instanceof Error ? reason.message : "Conversation could not be deleted.");
    }
  }

  function newChat() {
    if (busy) return;
    setMessages([]);
    setConversation(null);
    setProvider("");
    setError("");
    setInput("");
  }

  async function send(text = input) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    setBusy(true); setError(""); setInput("");
    const tempId = -Date.now();
    setMessages(previous => [...previous, {id: tempId, role: "user", content: prompt}]);
    try {
      const result = await api<ChatResult>("/ai/chat", {
        method: "POST", body: {message: prompt, conversation_id: conversation},
      });
      setConversation(result.conversation_id);
      setProvider(result.provider);
      setMessages(previous => [...previous, {
        id: tempId - 1, role: "assistant", content: result.reply,
      }]);
      void refreshThreads();
    } catch (reason) {
      setMessages(previous => previous.filter(message => message.id !== tempId));
      setInput(prompt);
      setError(reason instanceof Error ? reason.message : "NestAI couldn't respond. Please try again.");
    } finally {setBusy(false)}
  }

  return <div className="nestai-page">
    <header className="page-heading-row">
      <div><div className="eyebrow">A LITTLE MORE CLARITY, ANYTIME</div>
        <h1>Meet NestAI.</h1>
        <p className="page-subtitle">Your thoughtful money companion, grounded in your recorded finances.</p>
      </div>
      <button className="button button-quiet" onClick={newChat} disabled={busy}>
        <Icon name="plus" size={17}/> New conversation
      </button>
    </header>
    <div className="ai-layout">
      <section className="panel ai-chat-panel" aria-label="NestAI conversation">
        <div className="ai-chat-header">
          <div className="ai-avatar"><Icon name="spark" size={23}/></div>
          <div><b>NestAI</b><small>{provider || "Your personal finance companion"}</small></div>
          <span className="ai-online"><i/> Ready to help</span>
        </div>
        <div className="ai-messages" role="log" aria-label="Conversation messages" aria-live="polite">
          {!messages.length ? <div className="ai-welcome">
            <div className="ai-welcome-icon"><Icon name="spark" size={29}/></div>
            <span className="eyebrow">CLARITY STARTS WITH A QUESTION</span>
            <h2>Let's make sense of your money.</h2>
            <p>Ask about the finances you've recorded, or start with one of these questions.</p>
            <div className="prompt-grid">
              {prompts.map(prompt => <button key={prompt} disabled={busy} onClick={() => void send(prompt)}>
                {prompt}<Icon name="chevron" size={15}/>
              </button>)}
            </div>
          </div> : messages.map(message => <div className={`chat-message ${message.role}`} key={message.id}>
            <div className="chat-avatar">{message.role === "assistant"
              ? <Icon name="spark" size={17}/> : "You"}</div>
            <div className="chat-bubble"><small>{message.role === "assistant" ? "NestAI" : "You"}</small>
              <p>{message.content}</p>
            </div>
          </div>)}
          {busy && <div className="chat-message assistant">
            <div className="chat-avatar"><Icon name="spark" size={17}/></div>
            <div className="chat-bubble"><small>NestAI is thinking</small><div className="typing-dots"><i/><i/><i/></div></div>
          </div>}
          <div ref={endRef}/>
        </div>
        {error && <div className="inline-alert error-alert ai-error" role="alert">{error}</div>}
        <form className="ai-composer" onSubmit={event => {event.preventDefault(); void send()}}>
          <label className="sr-only" htmlFor="nestai-message">Ask NestAI about your finances</label>
          <textarea id="nestai-message" value={input} maxLength={4000}
            onChange={event => setInput(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault(); void send();
              }
            }}
            placeholder="Ask about your money…" rows={2}/>
          <button className="send-button" disabled={!input.trim() || busy} aria-label="Send message">
            <Icon name="send" size={19}/>
          </button>
          <span>Enter to send · Shift + Enter for a new line</span>
        </form>
      </section>
      <aside className="ai-side-column">
        <section className="panel ai-side-card">
          <div className="panel-heading"><div>
            <h2>Recent conversations</h2><p>Pick up where you left off</p>
          </div><Icon name="clock" size={19}/></div>
          {threadError && <p className="inline-alert error-alert" role="alert">{threadError}</p>}
          {threads.length
            ? threads.slice(0, 8).map(thread => <div className="thread-row" key={thread.id}>
                <button className={`thread-item ${conversation === thread.id ? "selected" : ""}`}
                  onClick={() => void openThread(thread.id)} disabled={busy}>
                  <span>{thread.title}</span><Icon name="chevron" size={15}/>
                </button>
                <button className="thread-delete" aria-label={`Delete conversation ${thread.title}`}
                  title="Delete conversation" disabled={busy} onClick={() => void deleteThread(thread.id)}>
                  <Icon name="trash" size={14}/>
                </button>
              </div>)
            : <p className="thread-empty">Your recent chats will appear here.</p>}
        </section>
        <section className="panel ai-side-card">
          <div className="panel-heading"><div><h2>What you can explore</h2>
            <p>Thoughtful questions, useful answers</p></div><Icon name="spark" size={19}/></div>
          {[
            {icon: "chart", title: "Understand spending", desc: "Spot expense patterns."},
            {icon: "target", title: "Plan for goals", desc: "Consider savings timelines."},
            {icon: "calendar", title: "Stay a step ahead", desc: "Review upcoming commitments."},
          ].map(feature => <div className="ai-capability" key={feature.title}>
            <span><Icon name={feature.icon} size={18}/></span>
            <div><b>{feature.title}</b><small>{feature.desc}</small></div>
          </div>)}
        </section>
        <section className="ai-disclaimer"><Icon name="shield" size={19}/>
          <p><b>Your data is your business.</b> Chats are saved in your account. When an external AI provider is enabled, your question and a limited financial summary are sent to that provider. NestAI cannot move money or change records.</p>
        </section>
      </aside>
    </div>
  </div>;
}
