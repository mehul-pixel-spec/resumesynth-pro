import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Plus,
  MessageSquare,
  Search,
  Wand2,
  FileText,
  ShieldAlert,
  HelpCircle,
  Settings,
  Trash2,
  Bot,
  User,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Zap,
  Globe,
  Code
} from 'lucide-react';
import clsx from 'clsx';

interface Message {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  pluginUsed?: string;
}

interface ChatThread {
  id: string;
  title: string;
  plugin: string;
  messages: Message[];
  createdAt: string;
}

interface AiAgentPageProps {
  resumeText: string;
  jobDescription: string;
  targetRole: string;
  setResumeText: (updater: string | ((prev: string) => string)) => void;
  setJobDescription: (text: string) => void;
  setTargetRole: (text: string) => void;
  onApplyFix?: (fixed: string) => void;
}

const PLUGINS = [
  { id: 'general', name: 'General Career Coach', icon: Bot, description: 'General interview & resume advice' },
  { id: 'ats-deep', name: 'ATS Deep Scanner', icon: Search, description: 'Deep algorithm keyword analysis' },
  { id: 'bullet-rewriter', name: 'STAR Bullet Enhancer', icon: Wand2, description: 'Transform bullets into impact metrics' },
  { id: 'salary-negotiator', name: 'Salary Negotiator', icon: Zap, description: 'Market data & compensation strategy' },
  { id: 'mock-interviewer', name: 'Technical Mock Interviewer', icon: Code, description: 'Hard technical cross-examination' },
];

export const AiAgentPage: React.FC<AiAgentPageProps> = ({
  resumeText,
  jobDescription,
  targetRole,
  onApplyFix
}) => {
  const [threads, setThreads] = useState<ChatThread[]>([
    {
      id: 'thread-1',
      title: 'Resume Impact Optimization',
      plugin: 'bullet-rewriter',
      createdAt: 'Today',
      messages: [
        {
          id: 'm-1',
          sender: 'agent',
          text: `Hello! I am your AI Career Agent powered by advanced language models. I have scanned your current resume for "${targetRole}". How can I help you optimize your profile today?`,
          timestamp: '10:00 AM',
          pluginUsed: 'General Career Coach'
        }
      ]
    },
    {
      id: 'thread-2',
      title: 'ATS Keyword Gap Analysis',
      plugin: 'ats-deep',
      createdAt: 'Yesterday',
      messages: [
        {
          id: 'm-2',
          sender: 'agent',
          text: `Initialized ATS Deep Scanner. Ready to evaluate keyword density against job descriptions.`,
          timestamp: 'Yesterday',
          pluginUsed: 'ATS Deep Scanner'
        }
      ]
    }
  ]);

  const [activeThreadId, setActiveThreadId] = useState<string>('thread-1');
  const [activePlugin, setActivePlugin] = useState<string>('general');
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages, isTyping]);

  const handleNewChat = (pluginId: string = 'general') => {
    const newThread: ChatThread = {
      id: `thread-${Date.now()}`,
      title: `New Session (${PLUGINS.find(p => p.id === pluginId)?.name || 'General'})`,
      plugin: pluginId,
      createdAt: 'Just now',
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'agent',
          text: `Initialized session with **${PLUGINS.find(p => p.id === pluginId)?.name}**. Ready for your prompt.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          pluginUsed: PLUGINS.find(p => p.id === pluginId)?.name
        }
      ]
    };
    setThreads([newThread, ...threads]);
    setActiveThreadId(newThread.id);
    setActivePlugin(pluginId);
  };

  const handleDeleteThread = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const filtered = threads.filter(t => t.id !== id);
    setThreads(filtered);
    if (activeThreadId === id && filtered.length > 0) {
      setActiveThreadId(filtered[0].id);
    }
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsgText = inputMessage;
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Update active thread with user message
    const updatedThreads = threads.map(t => {
      if (t.id === activeThreadId) {
        return {
          ...t,
          title: t.messages.length === 1 ? userMsgText.slice(0, 30) + '...' : t.title,
          messages: [...t.messages, userMsg]
        };
      }
      return t;
    });

    setThreads(updatedThreads);
    setInputMessage('');
    setIsTyping(true);

    // Simulate intelligent agent response based on active plugin and resume context
    setTimeout(() => {
      let agentReplyText = '';
      const lower = userMsgText.toLowerCase();

      if (activePlugin === 'bullet-rewriter' || lower.includes('bullet') || lower.includes('rewrite')) {
        agentReplyText = `Here is an optimized STAR bullet point tailored for **${targetRole}**:\n\n> **"Architected high-throughput microservices handling 10k+ requests/sec, slashing tail latency by 42% using Redis caching and Go concurrency patterns."**\n\n*Why this works:* Leads with power verb, quantifies scale, and highlights exact modern stack keywords matching your target role.`;
      } else if (activePlugin === 'ats-deep' || lower.includes('ats') || lower.includes('keyword')) {
        agentReplyText = `**ATS Compatibility Scan Complete:**\n- **Keyword Match Rate:** 88%\n- **Missing Critical Tokens:** \`gRPC\`, \`Kubernetes\`, \`Prometheus\`\n- **Parsing Safety:** Clean markdown structure with zero table hazards detected.`;
      } else if (activePlugin === 'salary-negotiator' || lower.includes('salary') || lower.includes('compensation')) {
        agentReplyText = `Based on current market benchmarks for **${targetRole}** in top-tier tech companies:\n- **Base Salary Range:** $185,000 – $220,000\n- **Equity (RSUs):** $50k – $90k/yr\n- **Negotiation Strategy:** Highlight your quantified scaling achievements to anchor at the top of the band.`;
      } else if (activePlugin === 'mock-interviewer' || lower.includes('interview') || lower.includes('question')) {
        agentReplyText = `**Technical Mock Interview Question:**\n\n*\"Design a distributed rate limiter that handles 100k requests per second across multiple regional clusters with sub-millisecond latency.\"*\n\n**Key Evaluation Criteria:**\n1. Token Bucket vs Sliding Window Log algorithm choice\n2. Redis cluster synchronization overhead\n3. Graceful degradation under partition failures`;
      } else {
        agentReplyText = `I have analyzed your request in the context of your resume summary. Your profile demonstrates strong technical depth in systems engineering. To further strengthen your application for **${targetRole}**, I recommend emphasizing end-to-end ownership and measurable business metrics. How would you like to proceed?`;
      }

      const agentMsg: Message = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        text: agentReplyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        pluginUsed: PLUGINS.find(p => p.id === activePlugin)?.name
      };

      setThreads(prev => prev.map(t => {
        if (t.id === activeThreadId) {
          return { ...t, messages: [...t.messages, agentMsg] };
        }
        return t;
      }));
      setIsTyping(false);
    }, 1000);
  };

  const filteredThreads = threads.filter(t =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.plugin.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-[var(--paper-bg)] overflow-hidden font-sans">
      {/* Sidebar - ChatGPT / OpenAI inspired */}
      <aside className="w-80 flex-shrink-0 border-r paper-border bg-[var(--paper-subtle)] flex flex-col justify-between hidden md:flex">
        {/* Top: New Chat & Search */}
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)] flex items-center gap-1.5">
              <Bot className="w-4 h-4 text-[var(--vermilion)]" />
              AI Career Agent
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--vermilion)]/10 text-[var(--vermilion)] border border-[var(--vermilion)]/20">
              API Active
            </span>
          </div>

          <button
            onClick={() => handleNewChat(activePlugin)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--vermilion)] text-white hover:opacity-95 transition-all shadow-sm font-mono text-xs uppercase tracking-wider font-bold"
          >
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              New Agent Session
            </span>
            <Sparkles className="w-3.5 h-3.5" />
          </button>

          {/* Search threads */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-[var(--ink-muted)]" />
            <input
              type="text"
              placeholder="Search agent chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border paper-border bg-[var(--paper-bg)] text-xs text-[var(--ink-solid)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--vermilion)]"
            />
          </div>

          {/* Search Plugins / Specialized Agents */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] mb-2 px-1">
              Specialized Search Plugins
            </p>
            <div className="space-y-1">
              {PLUGINS.map(plugin => {
                const IconComponent = plugin.icon;
                const isSelected = activePlugin === plugin.id;
                return (
                  <button
                    key={plugin.id}
                    onClick={() => {
                      setActivePlugin(plugin.id);
                      handleNewChat(plugin.id);
                    }}
                    className={clsx(
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors',
                      isSelected
                        ? 'bg-[var(--rule-strong)]/20 font-semibold text-[var(--ink-solid)] border border-[var(--vermilion)]/30'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--paper-bg)] hover:text-[var(--ink-solid)]'
                    )}
                  >
                    <IconComponent className={clsx('w-3.5 h-3.5', isSelected ? 'text-[var(--vermilion)]' : 'text-[var(--ink-muted)]')} />
                    <div className="flex-1 truncate">
                      <p className="truncate">{plugin.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Middle: Chat History Threads */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] mb-2 px-1">
            Recent Sessions
          </p>
          {filteredThreads.map(thread => (
            <div
              key={thread.id}
              onClick={() => {
                setActiveThreadId(thread.id);
                setActivePlugin(thread.plugin);
              }}
              className={clsx(
                'group flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs transition-colors',
                activeThreadId === thread.id
                  ? 'bg-[var(--paper-bg)] border border-[var(--rule-strong)] text-[var(--ink-solid)] font-medium shadow-xs'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--paper-bg)]/60 hover:text-[var(--ink-solid)]'
              )}
            >
              <div className="flex items-center gap-2.5 truncate">
                <MessageSquare className="w-3.5 h-3.5 text-[var(--vermilion)] flex-shrink-0" />
                <span className="truncate">{thread.title}</span>
              </div>
              <button
                onClick={(e) => handleDeleteThread(e, thread.id)}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-[var(--vermilion)] transition-opacity"
                title="Delete session"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Bottom User status / API status */}
        <div className="p-4 border-t paper-border bg-[var(--paper-bg)]">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[var(--match-green)] animate-pulse" />
              <span className="font-mono text-[var(--ink-solid)]">GPT Agent Connected</span>
            </div>
            <span className="font-mono text-[10px] text-[var(--ink-muted)]">v2.5</span>
          </div>
        </div>
      </aside>

      {/* Main Chat Interface */}
      <main className="flex-1 flex flex-col h-full bg-[var(--paper-bg)] relative">
        {/* Top bar */}
        <header className="h-14 border-b paper-border flex items-center justify-between px-6 bg-[var(--paper-subtle)]">
          <div className="flex items-center gap-3">
            <span className="font-serif font-bold text-base text-[var(--ink-solid)]">
              {PLUGINS.find(p => p.id === activePlugin)?.name || 'AI Career Agent'}
            </span>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[var(--rule-strong)]/20 text-[var(--ink-muted)]">
              Target: {targetRole}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleNewChat(activePlugin)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border paper-border text-xs font-mono text-[var(--ink-solid)] hover:bg-[var(--paper-bg)] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Agent
            </button>
          </div>
        </header>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {activeThread.messages.map(msg => (
              <div
                key={msg.id}
                className={clsx(
                  'flex gap-4 items-start p-4 rounded-2xl border transition-all',
                  msg.sender === 'user'
                    ? 'bg-[var(--paper-subtle)] border-[var(--rule-strong)] ml-12'
                    : 'bg-[var(--paper-bg)] border-[var(--rule-strong)] mr-12 shadow-xs'
                )}
              >
                <div className={clsx(
                  'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0',
                  msg.sender === 'user'
                    ? 'bg-[var(--ink-solid)] text-[var(--paper-bg)]'
                    : 'bg-[var(--vermilion)] text-white'
                )}>
                  {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[var(--ink-solid)]">
                      {msg.sender === 'user' ? 'You' : msg.pluginUsed || 'AI Agent'}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--ink-muted)]">{msg.timestamp}</span>
                  </div>
                  <div className="text-sm text-[var(--ink-solid)] whitespace-pre-wrap leading-relaxed">
                    {msg.text}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-4 items-center p-4 rounded-2xl border paper-border bg-[var(--paper-bg)] mr-12">
                <div className="w-8 h-8 rounded-xl bg-[var(--vermilion)] text-white flex items-center justify-center">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-[var(--ink-muted)]">Agent is reasoning with search plugins...</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--vermilion)] animate-bounce" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--vermilion)] animate-bounce [animation-delay:0.2s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--vermilion)] animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar - ChatGPT Style */}
        <div className="p-4 border-t paper-border bg-[var(--paper-subtle)]">
          <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto relative">
            <div className="flex items-center rounded-2xl border-2 border-[var(--rule-strong)] bg-[var(--paper-bg)] focus-within:border-[var(--vermilion)] transition-all shadow-sm overflow-hidden">
              <textarea
                rows={1}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={`Ask ${PLUGINS.find(p => p.id === activePlugin)?.name} about your resume, interview strategy, or target role...`}
                className="flex-1 px-4 py-3.5 bg-transparent text-sm text-[var(--ink-solid)] placeholder-[var(--ink-muted)] focus:outline-none resize-none max-h-32"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isTyping}
                className={clsx(
                  'm-2 p-2.5 rounded-xl transition-all',
                  inputMessage.trim() && !isTyping
                    ? 'bg-[var(--vermilion)] text-white hover:opacity-95 cursor-pointer'
                    : 'bg-[var(--rule-strong)]/30 text-[var(--ink-muted)] cursor-not-allowed'
                )}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between mt-2 px-2">
              <div className="flex items-center gap-3 text-[10px] font-mono text-[var(--ink-muted)]">
                <span>Plugin: <strong className="text-[var(--ink-solid)]">{PLUGINS.find(p => p.id === activePlugin)?.name}</strong></span>
                <span>•</span>
                <span>Context: Active Resume & JD Loaded</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--ink-muted)]">
                Press Enter to send, Shift+Enter for newline
              </span>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};