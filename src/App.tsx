import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  Bot,
  BookOpen,
  BrainCircuit,
  ChevronRight,
  CircleUserRound,
  Cpu,
  Layers3,
  LockKeyhole,
  Menu,
  MessageCircle,
  Network,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
  Zap,
} from 'lucide-react'
import './App.css'

type Message = { role: 'assistant' | 'user'; text: string }

const topics = [
  { title: 'Computer Basics', description: 'Hardware, operating systems, and how a PC starts.', icon: Cpu, color: '#b8e8d2', count: '12 lessons' },
  { title: 'Programming', description: 'Learn code, algorithms, and software design step by step.', icon: Terminal, color: '#ffd8a8', count: '18 lessons' },
  { title: 'Networking', description: 'Understand the internet, Wi-Fi, routers, and protocols.', icon: Network, color: '#c9d7ff', count: '10 lessons' },
  { title: 'AI & Data', description: 'Explore data, machine learning, and intelligent systems.', icon: BrainCircuit, color: '#decaff', count: '14 lessons' },
  { title: 'Cybersecurity', description: 'Stay safe with passwords, threats, and digital security.', icon: ShieldCheck, color: '#ffc7c7', count: '9 lessons' },
  { title: 'Software Tools', description: 'Discover apps, databases, cloud tools, and workflows.', icon: Layers3, color: '#bee0ef', count: '16 lessons' },
]

const starters = [
  'How does a computer start?',
  'Explain the internet in simple terms',
  'What is an operating system?',
]

function App() {
  const [query, setQuery] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(() => !localStorage.getItem('macnet-user'))
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [user, setUser] = useState<string | null>(() => localStorage.getItem('macnet-user'))
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Hi! I’m MacNet AI. What computer or software topic can I help you understand?' },
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, chatLoading])

  const submitAuth = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') || 'Wayne')
    const email = String(data.get('email') || '')
    const displayName = authMode === 'signup' ? name : email.split('@')[0] || 'Learner'
    localStorage.setItem('macnet-user', displayName)
    setUser(displayName)
    setAuthOpen(false)
  }

  const signOut = () => {
    localStorage.removeItem('macnet-user')
    setUser(null)
  }

  const searchTopics = topics.filter((topic) =>
    `${topic.title} ${topic.description}`.toLowerCase().includes(query.toLowerCase()),
  )

  const ask = async (text: string) => {
    const prompt = text.trim()
    if (!prompt) return
    setMessages((current) => [...current, { role: 'user', text: prompt }])
    setChatInput('')
    setChatLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'MacNet AI could not answer right now.')
      setMessages((current) => [...current, { role: 'assistant', text: data.reply }])
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: error instanceof Error ? error.message : 'MacNet AI could not answer right now. Please try again.',
        },
      ])
    } finally {
      setChatLoading(false)
    }
  }

  const sendChat = (event: FormEvent) => {
    event.preventDefault()
    void ask(chatInput)
  }

  const openTopicChat = (topic: string) => {
    setChatOpen(true)
    void ask(`Teach me the basics of ${topic}`)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" aria-label="MacNet home" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <span className="brand-mark"><Zap size={18} fill="currentColor" /></span>
          <span>MacNet</span>
        </button>

        <nav className="desktop-nav" aria-label="Main navigation">
          <a className="active" href="#learn">Learn</a>
          <a href="#topics">Topics</a>
          <button onClick={() => setChatOpen(true)}>AI Assistant</button>
        </nav>

        <div className="top-actions">
          {user ? (
            <button className="profile" onClick={signOut} title="Sign out">
              <CircleUserRound size={20} />
              <span>{user}</span>
            </button>
          ) : (
            <button className="profile" onClick={() => setAuthOpen(true)}>
              <CircleUserRound size={20} />
              <span>Sign in</span>
            </button>
          )}
          <button className="menu-button" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Menu size={22} />
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-menu">
          <button className="close-menu" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X /></button>
          <a href="#learn" onClick={() => setMobileOpen(false)}>Learn</a>
          <a href="#topics" onClick={() => setMobileOpen(false)}>Topics</a>
          <button onClick={() => { setMobileOpen(false); setChatOpen(true) }}>AI Assistant</button>
        </div>
      )}

      <main>
        <section className="hero-section" id="learn">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={15} /> Learn technology your way</span>
            <h1>Understand computers.<br /><em>Build your future.</em></h1>
            <p>Simple answers, clear lessons, and an AI tutor for every question about computers and software.</p>
          </div>

          <div className="search-panel">
            <label htmlFor="topic-search">What do you want to learn?</label>
            <div className="search-box">
              <Search size={20} />
              <input
                id="topic-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search hardware, coding, networking..."
              />
              {query && (
                <button aria-label="Clear search" onClick={() => setQuery('')}><X size={18} /></button>
              )}
              <button className="search-button" aria-label="Search" onClick={() => document.getElementById('topics')?.scrollIntoView({ behavior: 'smooth' })}>
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </section>

        <section className="topics-section" id="topics">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Explore knowledge</span>
              <h2>Popular topics</h2>
            </div>
            <button className="view-all" onClick={() => setQuery('')}>View all <ChevronRight size={16} /></button>
          </div>

          {searchTopics.length ? (
            <div className="topic-grid">
              {searchTopics.map((topic) => {
                const Icon = topic.icon
                return (
                  <article className="topic-card" key={topic.title}>
                    <div className="topic-icon" style={{ background: topic.color }}>
                      <Icon size={25} strokeWidth={1.8} />
                    </div>
                    <div className="topic-content">
                      <h3>{topic.title}</h3>
                      <p>{topic.description}</p>
                      <div className="topic-meta">
                        <span><BookOpen size={14} /> {topic.count}</span>
                        <button aria-label={`Learn ${topic.title}`} onClick={() => openTopicChat(topic.title)}>
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={28} />
              <h3>No topics found</h3>
              <p>Try “computer”, “network”, or “AI”.</p>
            </div>
          )}
        </section>

        <section className="quick-section">
          <div className="quick-copy">
            <span className="section-kicker">MacNet AI</span>
            <h2>Have a question? Just ask.</h2>
            <p>Get clear, beginner-friendly explanations from a tutor that is available any time.</p>
          </div>
          <div className="starter-grid">
            {starters.map((starter) => (
              <button key={starter} onClick={() => { setChatOpen(true); void ask(starter) }}>
                <MessageCircle size={18} />
                <span>{starter}</span>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <div className="brand footer-brand"><span className="brand-mark"><Zap size={18} fill="currentColor" /></span><span>MacNet</span></div>
        <p>MacNet CEO Wayne Makwinja</p>
        <span>Learn. Build. Understand.</span>
      </footer>

      {chatOpen && (
        <aside className="chat-panel" aria-label="MacNet AI assistant">
          <header>
            <div className="chat-title">
              <span><Bot size={20} /></span>
              <div><strong>MacNet AI</strong><small><i /> Online tutor</small></div>
            </div>
            <button aria-label="Close assistant" onClick={() => setChatOpen(false)}><X size={20} /></button>
          </header>
          <div className="chat-messages">
            {messages.map((message, index) => (
              <div className={`message ${message.role}`} key={`${message.role}-${index}`}>
                {message.role === 'assistant' && <span className="bot-avatar"><Bot size={16} /></span>}
                <p>{message.text}</p>
              </div>
            ))}
            {chatLoading && (
              <div className="message assistant">
                <span className="bot-avatar"><Bot size={16} /></span>
                <p className="typing"><i /><i /><i /></p>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <form className="chat-form" onSubmit={sendChat}>
            <input
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder="Ask about computers..."
              aria-label="Message MacNet AI"
            />
            <button disabled={chatLoading || !chatInput.trim()} aria-label="Send message"><Send size={18} /></button>
          </form>
        </aside>
      )}

      {!chatOpen && (
        <button className="floating-chat" aria-label="Open MacNet AI" onClick={() => setChatOpen(true)}>
          <MessageCircle size={22} />
          <span>Ask MacNet AI</span>
        </button>
      )}

      {authOpen && (
        <div className="auth-overlay" role="dialog" aria-modal="true" aria-label={authMode === 'signin' ? 'Sign in' : 'Create account'}>
          <div className="auth-card">
            <button className="auth-close" aria-label="Close" onClick={() => { if (user) setAuthOpen(false) }}><X size={18} /></button>
            <div className="auth-brand"><span className="brand-mark"><Zap size={18} fill="currentColor" /></span><strong>MacNet</strong></div>
            <h2>{authMode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
            <p>{authMode === 'signin' ? 'Continue your learning journey.' : 'Start learning computers and software.'}</p>
            <form onSubmit={submitAuth}>
              {authMode === 'signup' && (
                <label>Full name<input name="name" required placeholder="Wayne Makwinja" /></label>
              )}
              <label>Email address<input name="email" type="email" required placeholder="you@example.com" /></label>
              <label>Password<div className="password-field"><LockKeyhole size={16} /><input name="password" type="password" required minLength={6} placeholder="At least 6 characters" /></div></label>
              <button className="auth-submit" type="submit">{authMode === 'signin' ? 'Sign in' : 'Create account'} <ArrowRight size={17} /></button>
            </form>
            <button className="auth-switch" onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}>
              {authMode === 'signin' ? 'New to MacNet? Create an account' : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
