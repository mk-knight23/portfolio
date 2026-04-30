"use client";

import { useState, useEffect, useRef } from "react";

// --- Animated Counter Component ---
function AnimatedCounter({ target, suffix = "", duration = 2000 }: { target: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [isVisible, target, duration]);

  return <div ref={ref}>{count}{suffix}</div>;
}

// --- Fade In On Scroll ---
function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// --- Particle Background ---
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${p.opacity})`;
        ctx.fill();
      });

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}

// --- Navigation ---
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const links = [
    { label: "About", href: "#about" },
    { label: "Ecosystem", href: "#ecosystem" },
    { label: "Projects", href: "#projects" },
    { label: "Skills", href: "#skills" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "glass py-3" : "py-5"}`}>
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        <a href="#" className="text-xl font-bold gradient-text">MK</a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a key={l.label} href={l.href} className="text-sm text-zinc-400 hover:text-white transition-colors">
              {l.label}
            </a>
          ))}
          <a href="#contact" className="px-4 py-2 rounded-full bg-accent/20 text-accent text-sm font-medium hover:bg-accent/30 transition-colors">
            Let's Talk
          </a>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-zinc-400" onClick={() => setMobileOpen(!mobileOpen)}>
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden glass mt-2 mx-4 rounded-xl p-4 flex flex-col gap-3">
          {links.map((l) => (
            <a key={l.label} href={l.href} onClick={() => setMobileOpen(false)} className="text-zinc-400 hover:text-white py-2">
              {l.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}

// --- Hero Section ---
function Hero() {
  const [typedText, setTypedText] = useState("");
  const fullText = "AI Organization Architect";

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      setTypedText(fullText.slice(0, i + 1));
      i++;
      if (i >= fullText.length) clearInterval(timer);
    }, 60);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center grid-bg overflow-hidden">
      {/* Gradient orbs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "1.5s" }} />

      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-zinc-400 mb-8">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Available for opportunities
        </div>

        <h1 className="text-5xl md:text-7xl font-bold mb-4 leading-tight">
          Hi, I'm{" "}
          <span className="gradient-text">Musharraf Kazi</span>
        </h1>

        <p className="text-xl md:text-2xl text-zinc-400 mb-8 h-8">
          {typedText}
          <span className="animate-pulse text-accent">|</span>
        </p>

        <p className="text-zinc-500 text-lg max-w-2xl mx-auto mb-10">
          Building autonomous AI systems, multi-agent architectures, and AI-led organizations.
          60+ projects shipped. Thinking in ecosystems, not just projects.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a href="#ecosystem" className="px-8 py-3 rounded-full bg-accent text-white font-medium hover:bg-indigo-500 transition-all hover:shadow-lg hover:shadow-indigo-500/25">
            Explore My Work
          </a>
          <a href="#contact" className="px-8 py-3 rounded-full glass text-white font-medium hover:bg-white/10 transition-all">
            Get In Touch
          </a>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>
    </section>
  );
}

// --- Stats Section ---
function Stats() {
  const stats = [
    { label: "Projects Shipped", value: 60, suffix: "+" },
    { label: "Years Experience", value: 6, suffix: "+" },
    { label: "AI/LLM Integrations", value: 30, suffix: "+" },
    { label: "Ecosystem Products", value: 10, suffix: "+" },
  ];

  return (
    <section className="py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s) => (
            <FadeIn key={s.label}>
              <div className="text-center p-6 rounded-2xl glass card-hover">
                <div className="text-3xl md:text-4xl font-bold gradient-text mb-2">
                  <AnimatedCounter target={s.value} suffix={s.suffix} />
                </div>
                <div className="text-sm text-zinc-500">{s.label}</div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// --- About Section ---
function About() {
  return (
    <section id="about" className="py-24 relative z-10">
      <div className="max-w-6xl mx-auto px-6">
        <FadeIn>
          <div className="text-center mb-16">
            <span className="text-accent text-sm font-medium uppercase tracking-wider">About Me</span>
            <h2 className="text-3xl md:text-5xl font-bold mt-3">
              Building the <span className="gradient-text">Future of AI</span>
            </h2>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <FadeIn>
            <div className="space-y-6 text-zinc-400 text-lg leading-relaxed">
              <p>
                I'm not just "learning AI" — I'm <span className="text-white font-medium">building AI systems</span>,{" "}
                <span className="text-white font-medium">designing AI products</span>, and{" "}
                <span className="text-white font-medium">thinking in ecosystems</span>.
              </p>
              <p>
                With 6+ years in Full Stack development and AI, I architect multi-agent systems,
                build RAG pipelines, and ship products at scale. My approach is systems-first:
                every project connects to a larger vision of AI-led organizations.
              </p>
              <p>
                Currently focused on autonomous AI agents, AI SaaS products targeting $10K+ MRR,
                and building organizations that run themselves.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={200}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: "🤖", title: "AI Agents", desc: "Multi-agent orchestration & LangGraph" },
                { icon: "🚀", title: "Full Stack", desc: "Next.js, FastAPI, TypeScript, Python" },
                { icon: "🧠", title: "RAG Systems", desc: "Hierarchical RAG & vector databases" },
                { icon: "☁️", title: "Cloud Native", desc: "Docker, Vercel, Cloudflare, Supabase" },
              ].map((item) => (
                <div key={item.title} className="p-5 rounded-2xl glass card-hover">
                  <div className="text-2xl mb-2">{item.icon}</div>
                  <div className="text-white font-medium text-sm">{item.title}</div>
                  <div className="text-zinc-500 text-xs mt-1">{item.desc}</div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// --- Ecosystem Section ---
function Ecosystem() {
  const ecosystems = [
    {
      name: "VIBE",
      description: "Complete development environment spanning CLI, VS Code extension, Chat, and Web — all in one monorepo.",
      tags: ["CLI", "VS Code", "Chat", "Web", "Monorepo"],
      color: "from-blue-500 to-cyan-500",
      icon: "⚡",
    },
    {
      name: "AI-VIBE",
      description: "10 AI products powered by 30+ LLM integrations. A full ecosystem of intelligent applications.",
      tags: ["10 Products", "30+ LLMs", "Multi-Model", "AI Platform"],
      color: "from-purple-500 to-pink-500",
      icon: "🧠",
    },
    {
      name: "AI-SDK",
      description: "10 specialized SDKs for seamless AI integration. Abstract complexity, enable rapid development.",
      tags: ["10 SDKs", "TypeScript", "Python", "Developer Tools"],
      color: "from-emerald-500 to-teal-500",
      icon: "🔧",
    },
  ];

  return (
    <section id="ecosystem" className="py-24 relative z-10">
      <div className="max-w-6xl mx-auto px-6">
        <FadeIn>
          <div className="text-center mb-16">
            <span className="text-accent text-sm font-medium uppercase tracking-wider">Ecosystem</span>
            <h2 className="text-3xl md:text-5xl font-bold mt-3">
              Systems That <span className="gradient-text">Scale Together</span>
            </h2>
            <p className="text-zinc-500 mt-4 max-w-2xl mx-auto">
              I don't build isolated projects. I build interconnected ecosystems where each piece amplifies the others.
            </p>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-3 gap-6">
          {ecosystems.map((eco, i) => (
            <FadeIn key={eco.name} delay={i * 150}>
              <div className="group p-8 rounded-3xl glass card-hover relative overflow-hidden">
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${eco.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                <div className="text-4xl mb-4">{eco.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{eco.name}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed mb-6">{eco.description}</p>
                <div className="flex flex-wrap gap-2">
                  {eco.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-full bg-white/5 text-xs text-zinc-400">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// --- Projects Section ---
function Projects() {
  const projects = [
    {
      title: "Autonomous AI Research Agent",
      description: "Self-running agent that scrapes tech news, analyzes trends, and delivers curated AI research reports via email.",
      tags: ["Python", "Web Scraping", "LLM", "Automation"],
      status: "Live",
    },
    {
      title: "LinkedIn Content Pipeline",
      description: "Automated GitHub analysis → LinkedIn content generation. Analyzes repos, generates posts, and publishes autonomously.",
      tags: ["LinkedIn API", "GitHub API", "Content AI", "Cron"],
      status: "Live",
    },
    {
      title: "Multi-LLM Orchestration",
      description: "Routing layer for 30+ LLMs with fallback chains, cost optimization, and performance monitoring across providers.",
      tags: ["LangChain", "Multi-Provider", "Routing", "Cost Optimization"],
      status: "Live",
    },
    {
      title: "Hermes Agent Ecosystem",
      description: "Cross-platform AI assistant running on Telegram, WhatsApp, and Email with skills, cron jobs, and memory.",
      tags: ["Hermes", "Multi-Platform", "Skills", "Memory"],
      status: "Live",
    },
    {
      title: "Universal Scraper Engine",
      description: "6-engine scraping system (Scrapy, Puppeteer, Cheerio, Kimurai, Goutte, BeautifulSoup) with unified interface.",
      tags: ["Scrapy", "Puppeteer", "6 Engines", "Unified API"],
      status: "Live",
    },
    {
      title: "Google Workspace Automation",
      description: "Full G Suite automation: Gmail, Calendar, Drive, Docs, Sheets — all orchestrated via OAuth and APIs.",
      tags: ["Google API", "OAuth", "Automation", "G Suite"],
      status: "Live",
    },
  ];

  return (
    <section id="projects" className="py-24 relative z-10">
      <div className="max-w-6xl mx-auto px-6">
        <FadeIn>
          <div className="text-center mb-16">
            <span className="text-accent text-sm font-medium uppercase tracking-wider">Projects</span>
            <h2 className="text-3xl md:text-5xl font-bold mt-3">
              What I've <span className="gradient-text">Built</span>
            </h2>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p, i) => (
            <FadeIn key={p.title} delay={i * 100}>
              <div className="p-6 rounded-2xl glass card-hover group">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-400" />
                    <span className="text-xs text-green-400 font-medium">{p.status}</span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-accent transition-colors">{p.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed mb-4">{p.description}</p>
                <div className="flex flex-wrap gap-2">
                  {p.tags.map((tag) => (
                    <span key={tag} className="px-2 py-1 rounded-md bg-accent/10 text-accent text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// --- Skills Section ---
function Skills() {
  const skillCategories = [
    {
      title: "AI & ML",
      skills: ["LangGraph", "LangChain", "RAG/H-RAG", "Multi-LLM Systems", "Agent Orchestration", "Prompt Engineering"],
    },
    {
      title: "Frontend",
      skills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Cloudflare Workers"],
    },
    {
      title: "Backend",
      skills: ["FastAPI", "Python", "Node.js", "REST APIs", "GraphQL"],
    },
    {
      title: "Infrastructure",
      skills: ["Docker", "Vercel", "Supabase", "PostgreSQL", "Redis", "System Design"],
    },
  ];

  return (
    <section id="skills" className="py-24 relative z-10">
      <div className="max-w-6xl mx-auto px-6">
        <FadeIn>
          <div className="text-center mb-16">
            <span className="text-accent text-sm font-medium uppercase tracking-wider">Skills</span>
            <h2 className="text-3xl md:text-5xl font-bold mt-3">
              Technical <span className="gradient-text">Arsenal</span>
            </h2>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-8">
          {skillCategories.map((cat, i) => (
            <FadeIn key={cat.title} delay={i * 150}>
              <div className="p-8 rounded-3xl glass">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent text-sm font-bold">
                    {i + 1}
                  </span>
                  {cat.title}
                </h3>
                <div className="flex flex-wrap gap-3">
                  {cat.skills.map((skill) => (
                    <span key={skill} className="px-4 py-2 rounded-xl bg-white/5 text-zinc-300 text-sm hover:bg-accent/20 hover:text-accent transition-colors cursor-default">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// --- Contact Section ---
function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText("mk.knight970@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="py-24 relative z-10">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <FadeIn>
          <span className="text-accent text-sm font-medium uppercase tracking-wider">Contact</span>
          <h2 className="text-3xl md:text-5xl font-bold mt-3 mb-6">
            Let's Build <span className="gradient-text">Something Great</span>
          </h2>
          <p className="text-zinc-500 text-lg max-w-xl mx-auto mb-10">
            Whether it's an AI engineering role, a SaaS collaboration, or building the next autonomous system — let's talk.
          </p>
        </FadeIn>

        <FadeIn delay={200}>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={copyEmail}
              className="px-8 py-4 rounded-2xl glass text-white font-medium hover:bg-white/10 transition-all flex items-center gap-3"
            >
              <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              mk.knight970@gmail.com
              {copied && <span className="text-green-400 text-sm ml-2">Copied!</span>}
            </button>
          </div>
        </FadeIn>

        <FadeIn delay={400}>
          <div className="mt-16 pt-8 border-t border-white/5 text-zinc-600 text-sm">
            <p>Built with Next.js · Designed with ♥ · Powered by AI</p>
            <p className="mt-2">© {new Date().getFullYear()} Musharraf Kazi</p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

// --- Main Page ---
export default function Home() {
  return (
    <main className="relative">
      <ParticleField />
      <Navbar />
      <Hero />
      <Stats />
      <About />
      <Ecosystem />
      <Projects />
      <Skills />
      <Contact />
    </main>
  );
}
