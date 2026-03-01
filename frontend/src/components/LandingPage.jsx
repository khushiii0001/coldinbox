import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search, Mail, Bot, BarChart2, RefreshCw, Target,
  Globe, MessageSquare, Shield, Calendar, TrendingUp,
  Link as LinkIcon, ArrowRight, Check, Zap, Users,
  Building2, Layers, GitBranch, Code, Bell, Star,
  ChevronRight, Menu, X,
} from "lucide-react";

// ─── Fade-in animation wrapper ────────────────────────────────────────────────
const FadeIn = ({ children, delay = 0, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 32 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.65, delay, ease: [0.21, 1.11, 0.81, 0.99] }}
    className={className}
  >
    {children}
  </motion.div>
);

// ─── Navbar ───────────────────────────────────────────────────────────────────
const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      data-testid="navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/90 backdrop-blur-xl shadow-[0_1px_0_0_rgba(0,0,0,0.06)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2.5" data-testid="navbar-logo">
          <div className="w-8 h-8 bg-black rounded-xl flex items-center justify-center">
            <Mail className="w-4 h-4 text-white" />
          </div>
          <span className="font-outfit font-semibold text-slate-900 text-lg">ColdInbox AI</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {["Features", "How It Works", "Pricing"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              className="text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors"
            >
              {item}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/dashboard"
            className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors px-4 py-2"
            data-testid="navbar-dashboard-link"
          >
            Dashboard
          </Link>
          <Link
            to="/signup"
            className="bg-black text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-slate-800 transition-all duration-300 hover:scale-105 active:scale-95"
            data-testid="navbar-start-btn"
          >
            Start Free Trial
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-slate-700 p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
          data-testid="mobile-menu-btn"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-4 space-y-3">
          {["Features", "How It Works", "Pricing"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              className="block text-slate-700 font-medium py-2"
              onClick={() => setMobileOpen(false)}
            >
              {item}
            </a>
          ))}
          <Link
            to="/signup"
            className="block bg-black text-white text-center font-medium px-5 py-3 rounded-full mt-2"
            onClick={() => setMobileOpen(false)}
          >
            Start Free Trial
          </Link>
        </div>
      )}
    </nav>
  );
};

// ─── Dashboard Mockup (Hero visual) ──────────────────────────────────────────
const DashboardMockup = () => (
  <div
    className="bg-white rounded-2xl overflow-hidden border border-slate-200"
    style={{ boxShadow: "0 60px 120px -20px rgba(0,0,0,0.15), 0 20px 40px -10px rgba(59,130,246,0.08)" }}
  >
    {/* Browser chrome */}
    <div className="bg-slate-100 px-4 py-2.5 flex items-center gap-1.5 border-b border-slate-200">
      <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
      <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
      <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
      <div className="ml-3 flex-1 bg-white rounded-md px-3 py-1 text-xs text-slate-400 font-mono">
        app.coldinbox.ai/dashboard
      </div>
    </div>

    {/* Dashboard body */}
    <div className="flex bg-slate-50" style={{ height: 320 }}>
      {/* Sidebar */}
      <div className="w-14 bg-white border-r border-slate-100 flex flex-col items-center py-4 gap-4 shrink-0">
        <div className="w-7 h-7 bg-black rounded-lg" />
        <div className="mt-2 space-y-3">
          {[BarChart2, Mail, TrendingUp, Target].map((Icon, i) => (
            <div
              key={i}
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                i === 0 ? "bg-blue-50 text-blue-600" : "text-slate-300"
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 p-4 overflow-hidden">
        <p className="text-xs font-outfit font-semibold text-slate-800 mb-3">Overview</p>

        {/* Stat cards */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {[
            { label: "Emails Sent", value: "2,847", color: "#3b82f6", bg: "#eff6ff" },
            { label: "Replies", value: "324", color: "#10b981", bg: "#ecfdf5" },
            { label: "Open Rate", value: "68.4%", color: "#f59e0b", bg: "#fffbeb" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl p-2.5 border border-slate-100">
              <div className="text-[10px] text-slate-400 mb-0.5">{stat.label}</div>
              <div className="font-outfit font-semibold text-slate-800 text-sm">{stat.value}</div>
              <div className="h-1 rounded-full mt-1.5" style={{ background: stat.bg }}>
                <div className="h-1 rounded-full w-3/4" style={{ background: stat.color }} />
              </div>
            </div>
          ))}
        </div>

        {/* Mini bar chart */}
        <div className="bg-white rounded-xl p-3 border border-slate-100 mb-3">
          <div className="text-[10px] text-slate-400 mb-2">Emails Sent (7 days)</div>
          <div className="flex items-end gap-1 h-12">
            {[45, 72, 58, 90, 65, 84, 78].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm"
                style={{
                  height: `${(h / 90) * 100}%`,
                  background: i === 3 ? "#3b82f6" : "#dbeafe",
                }}
              />
            ))}
          </div>
        </div>

        {/* Activity */}
        <div className="space-y-1.5">
          {[
            { text: "acme.io audited", icon: "blue" },
            { text: "Email sent to Jordan Lee", icon: "green" },
            { text: "Reply from Maria Garcia", icon: "purple" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{
                  background: item.icon === "blue" ? "#3b82f6" : item.icon === "green" ? "#10b981" : "#8b5cf6",
                }}
              />
              <span className="text-[11px] text-slate-500">{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// ─── Hero Section ─────────────────────────────────────────────────────────────
const HeroSection = () => (
  <section
    id="hero"
    className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 overflow-hidden bg-white"
    data-testid="hero-section"
  >
    {/* Background blobs */}
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-blue-50 rounded-full blur-3xl opacity-70" />
      <div className="absolute top-40 right-0 w-64 h-64 bg-blue-100 rounded-full blur-3xl opacity-30" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-slate-100 rounded-full blur-3xl opacity-50" />
    </div>

    <div className="relative max-w-7xl mx-auto px-6 lg:px-8 text-center">
      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5 mb-8"
        data-testid="hero-badge"
      >
        <Zap className="w-3.5 h-3.5 text-blue-600" />
        <span className="text-blue-700 text-sm font-medium">AI-Powered Cold Email Automation</span>
      </motion.div>

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="font-outfit text-5xl md:text-7xl font-semibold tracking-tight text-slate-900 mb-6 leading-[1.05]"
        data-testid="hero-headline"
      >
        Your AI Cold Email Agent.
        <br />
        <span className="text-blue-600">Audits. Writes. Sends.</span>
      </motion.h1>

      {/* Subtext */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="text-base md:text-lg text-slate-500 leading-relaxed max-w-2xl mx-auto mb-10"
        data-testid="hero-subtext"
      >
        ColdInbox AI scans any website, identifies gaps, generates a custom audit, and sends
        hyper-personalized cold emails — all without manual effort.
      </motion.p>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
      >
        <Link
          to="/signup"
          className="bg-black text-white font-medium px-8 py-3.5 rounded-full hover:bg-slate-800 transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg shadow-black/10 flex items-center gap-2"
          data-testid="hero-start-btn"
        >
          Start Free Trial <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/dashboard"
          state={{ demo: true }}
          className="border border-slate-200 text-slate-700 font-medium px-8 py-3.5 rounded-full hover:bg-slate-50 transition-all duration-300 flex items-center gap-2"
          data-testid="hero-demo-btn"
        >
          View Demo
        </Link>
      </motion.div>

      {/* Floating Dashboard Mockup */}
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.4 }}
        className="relative max-w-3xl mx-auto"
        data-testid="hero-mockup"
      >
        <motion.div
          animate={{ y: [-6, 6, -6] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transform: "perspective(1200px) rotateX(6deg)" }}
        >
          <DashboardMockup />
        </motion.div>
      </motion.div>
    </div>
  </section>
);

// ─── How It Works ─────────────────────────────────────────────────────────────
const HowItWorksSection = () => {
  const steps = [
    {
      num: "01",
      icon: Search,
      title: "AI Scans Target Website",
      desc: "Enter any URL. Our AI crawler instantly analyzes site structure, content gaps, missing CTAs, and growth opportunities.",
    },
    {
      num: "02",
      icon: Zap,
      title: "Generates Personalized Audit + Email",
      desc: "In seconds, receive a detailed website audit and a hyper-personalized cold email tailored to the prospect's exact situation.",
    },
    {
      num: "03",
      icon: TrendingUp,
      title: "Automatically Sends & Tracks Replies",
      desc: "Email sends automatically. Track opens, clicks, and replies in real-time. Smart follow-up sequences run on autopilot.",
    },
  ];

  return (
    <section id="how-it-works" className="py-24 md:py-32 bg-slate-50/50" data-testid="how-it-works-section">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <FadeIn className="text-center mb-16">
          <span className="text-blue-600 text-sm font-medium uppercase tracking-widest">How It Works</span>
          <h2 className="font-outfit text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 mt-3">
            Three steps to warm conversations
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, i) => {
            const StepIcon = step.icon;
            return (
              <FadeIn key={step.num} delay={i * 0.15}>
                <div className="relative bg-white rounded-3xl p-8 border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] transition-all duration-500 group" data-testid={`step-card-${i + 1}`}>
                  <div className="text-7xl font-outfit font-semibold text-slate-100 mb-4 group-hover:text-blue-50 transition-colors">
                    {step.num}
                  </div>
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-5">
                    <StepIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-outfit text-xl font-semibold text-slate-900 mb-3">{step.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
                  {i < steps.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 z-10">
                      <ChevronRight className="w-6 h-6 text-slate-200" />
                    </div>
                  )}
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ─── Features Section (Bento Grid) ───────────────────────────────────────────
const features = [
  { icon: Search, title: "AI Website Audit Engine", desc: "Deep crawl + intelligent gap analysis on any website in seconds.", span: "md:col-span-2" },
  { icon: Mail, title: "Hyper-Personalized Email Generator", desc: "GPT-4o crafts unique emails for every prospect." },
  { icon: Bot, title: "Automated Email Sending", desc: "Connect Gmail or SMTP. Emails go out automatically." },
  { icon: BarChart2, title: "Reply & Open Tracking", desc: "Real-time visibility into every open, click, and reply." },
  { icon: RefreshCw, title: "Smart Follow-Up Sequences", desc: "AI schedules follow-ups based on prospect behavior." },
  { icon: Target, title: "Lead Scoring AI", desc: "Prioritize hot leads automatically based on engagement signals. (Coming Soon)", span: "md:col-span-2" },
  { icon: Globe, title: "Multi-language Support", desc: "Send emails in 30+ languages with native tone. (Coming Soon)" },
  { icon: MessageSquare, title: "Tone Customization", desc: "Formal, casual, or persuasive — you choose the voice." },
  { icon: Shield, title: "Spam Score Optimizer", desc: "AI checks deliverability before every send. (Coming Soon)" },
  { icon: Calendar, title: "Follow-Up Scheduler", desc: "Smart scheduling based on timezone and open history." },
  { icon: TrendingUp, title: "Campaign Analytics", desc: "A/B test results, funnel metrics, ROI dashboards." },
  { icon: LinkIcon, title: "CRM Integration Ready", desc: "Sync with HubSpot, Salesforce, Pipedrive and more. (Coming Soon)" },
];

const FeaturesSection = () => (
  <section id="features" className="py-24 md:py-32 bg-white" data-testid="features-section">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <FadeIn className="text-center mb-16">
        <span className="text-blue-600 text-sm font-medium uppercase tracking-widest">Features</span>
        <h2 className="font-outfit text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 mt-3">
          Everything you need to close deals
        </h2>
        <p className="text-base md:text-lg text-slate-500 mt-4 max-w-xl mx-auto">
          A complete cold outreach platform powered by AI — from first audit to closed deal.
        </p>
      </FadeIn>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {features.map((f, i) => {
          const FeatureIcon = f.icon;
          return (
            <FadeIn key={f.title} delay={i * 0.05} className={f.span || ""}>
              <div
                className="bg-white border border-slate-100 rounded-3xl p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-400 h-full group"
                data-testid={`feature-card-${i}`}
              >
                <div className="w-11 h-11 bg-slate-50 group-hover:bg-blue-50 rounded-2xl flex items-center justify-center mb-5 transition-colors duration-300">
                  <FeatureIcon className="w-5 h-5 text-slate-600 group-hover:text-blue-600 transition-colors duration-300" />
                </div>
                <h3 className="font-outfit text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            </FadeIn>
          );
        })}
      </div>
    </div>
  </section>
);

// ─── Advanced Features (Dark Section) ────────────────────────────────────────
const advancedFeatures = [
  { icon: Layers, title: "Multi-client Dashboard", desc: "Manage all clients from one unified workspace." },
  { icon: Bot, title: "AI Reply Auto-Suggestions", desc: "AI drafts the perfect reply to every inbound message." },
  { icon: Code, title: "Gmail / SMTP / API Integration", desc: "Connect any email provider seamlessly." },
  { icon: TrendingUp, title: "Domain Warm-Up System", desc: "Gradually build your sending reputation automatically." },
  { icon: GitBranch, title: "A/B Testing Emails", desc: "Test subject lines, CTAs, and body copy at scale." },
  { icon: Target, title: "Smart Personalization Tokens", desc: "Dynamic variables pulled from live website data." },
  { icon: Users, title: "Team Collaboration", desc: "Assign campaigns, add comments, share results. (Coming Soon)" },
  { icon: Bell, title: "Webhook Support", desc: "Push events to Slack, Notion, or any custom endpoint. (Coming Soon)" },
];

const AdvancedFeaturesSection = () => (
  <section
    className="py-24 md:py-32 bg-[#0a0a0a]"
    data-testid="advanced-features-section"
  >
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <FadeIn className="text-center mb-16">
        <div className="inline-flex items-center gap-2 border border-white/10 bg-white/5 rounded-full px-4 py-1.5 mb-6">
          <Building2 className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-blue-400 text-sm font-medium">Pro Version</span>
        </div>
        <h2 className="font-outfit text-4xl md:text-5xl font-semibold tracking-tight text-white">
          Built for Agencies &amp; Growth Teams
        </h2>
        <p className="text-base md:text-lg text-slate-400 mt-4 max-w-xl mx-auto">
          Enterprise-grade tools that scale with your outreach operation.
        </p>
      </FadeIn>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {advancedFeatures.map((f, i) => {
          const AdvIcon = f.icon;
          return (
            <FadeIn key={f.title} delay={i * 0.05}>
              <div
                className="bg-white/5 border border-white/8 rounded-2xl p-6 hover:bg-white/8 hover:border-white/15 transition-all duration-400 group h-full"
                data-testid={`advanced-feature-${i}`}
              >
                <div className="w-10 h-10 bg-white/8 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600/20 transition-colors">
                  <AdvIcon className="w-4.5 h-4.5 text-slate-300 group-hover:text-blue-400 transition-colors" style={{ width: 18, height: 18 }} />
                </div>
                <h3 className="font-outfit text-sm font-semibold text-white mb-1.5">{f.title}</h3>
                <p className="text-slate-500 text-xs leading-relaxed">{f.desc}</p>
              </div>
            </FadeIn>
          );
        })}
      </div>
    </div>
  </section>
);

// ─── Pricing Section ──────────────────────────────────────────────────────────
const plans = [
  {
    name: "Starter",
    price: 29,
    desc: "Perfect for freelancers & solo founders",
    features: ["500 emails / month", "1 workspace", "AI website audit", "Basic analytics", "Gmail integration", "Email support"],
    cta: "Start Free Trial",
    popular: false,
  },
  {
    name: "Growth",
    price: 99,
    desc: "Most popular for growing agencies",
    features: ["5,000 emails / month", "3 workspaces", "Advanced AI + A/B testing", "Reply tracking", "Smart follow-ups", "Lead scoring AI", "Priority support"],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Agency",
    price: 299,
    desc: "Enterprise-grade for agencies",
    features: ["Unlimited emails", "Unlimited workspaces", "Team collaboration", "API access", "Webhook support", "Dedicated account manager"],
    cta: "Contact Sales",
    popular: false,
  },
];

const PricingSection = () => (
  <section id="pricing" className="py-24 md:py-32 bg-slate-50/50" data-testid="pricing-section">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <FadeIn className="text-center mb-16">
        <span className="text-blue-600 text-sm font-medium uppercase tracking-widest">Pricing</span>
        <h2 className="font-outfit text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 mt-3">
          Simple, transparent pricing
        </h2>
        <p className="text-base md:text-lg text-slate-500 mt-4">
          Start free. Upgrade when you're ready.
        </p>
      </FadeIn>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((plan, i) => (
          <FadeIn key={plan.name} delay={i * 0.1}>
            <div
              className={`relative rounded-3xl p-8 transition-all duration-500 h-full flex flex-col ${
                plan.popular
                  ? "bg-black text-white shadow-[0_20px_60px_rgba(0,0,0,0.2)] scale-[1.02]"
                  : "bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_40px_rgba(0,0,0,0.08)]"
              }`}
              data-testid={`pricing-card-${plan.name.toLowerCase()}`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-medium px-4 py-1 rounded-full">
                  Most Popular
                </div>
              )}
              <div className="mb-6">
                <h3 className={`font-outfit text-xl font-semibold mb-1 ${plan.popular ? "text-white" : "text-slate-900"}`}>
                  {plan.name}
                </h3>
                <p className={`text-sm mb-5 ${plan.popular ? "text-slate-400" : "text-slate-500"}`}>{plan.desc}</p>
                <div className="flex items-baseline gap-1">
                  <span className={`font-outfit text-4xl font-semibold ${plan.popular ? "text-white" : "text-slate-900"}`}>
                    ${plan.price}
                  </span>
                  <span className={`text-sm ${plan.popular ? "text-slate-400" : "text-slate-500"}`}>/month</span>
                </div>
              </div>

              <ul className="space-y-3 flex-1 mb-8">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2.5">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${plan.popular ? "bg-blue-600" : "bg-slate-100"}`}>
                      <Check className={`w-2.5 h-2.5 ${plan.popular ? "text-white" : "text-slate-600"}`} />
                    </div>
                    <span className={`text-sm ${plan.popular ? "text-slate-300" : "text-slate-600"}`}>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={plan.cta === "Contact Sales" ? "#" : "/signup"}
                className={`w-full text-center font-medium py-3.5 rounded-full transition-all duration-300 hover:scale-105 active:scale-95 ${
                  plan.popular
                    ? "bg-blue-600 text-white hover:bg-blue-500"
                    : "bg-slate-900 text-white hover:bg-slate-700"
                }`}
                data-testid={`pricing-cta-${plan.name.toLowerCase()}`}
              >
                {plan.cta}
              </Link>
            </div>
          </FadeIn>
        ))}
      </div>
    </div>
  </section>
);

// ─── Footer ───────────────────────────────────────────────────────────────────
const Footer = () => (
  <footer className="bg-white border-t border-slate-100 py-16" data-testid="footer">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
        <div className="col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 bg-black rounded-xl flex items-center justify-center">
              <Mail className="w-4 h-4 text-white" />
            </div>
            <span className="font-outfit font-semibold text-slate-900 text-lg">ColdInbox AI</span>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
            The AI Cold Email Agent that audits websites and sends personalized outreach automatically.
          </p>
        </div>
        {[
          { title: "Product", links: ["Features", "Pricing", "Changelog", "API Docs"] },
          { title: "Company", links: ["About", "Blog", "Careers", "Press"] },
          { title: "Legal", links: ["Privacy", "Terms", "Security", "GDPR"] },
        ].map((col) => (
          <div key={col.title}>
            <h4 className="font-outfit font-semibold text-slate-900 text-sm mb-4">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map((link) => (
                <li key={link}>
                  <a href="#" className="text-slate-500 hover:text-slate-900 text-sm transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-100 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-slate-400 text-sm">&copy; 2025 ColdInbox AI. All rights reserved.</p>
        <p className="text-slate-400 text-sm"> AI for the modern growth team.</p>
      </div>
    </div>
  </footer>
);

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function LandingPage() {
  const location = useLocation();
  useEffect(() => {
    if (location.hash === "#pricing") {
      document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <HowItWorksSection />
      <FeaturesSection />
      <AdvancedFeaturesSection />
      <PricingSection />
      <Footer />
    </div>
  );
}
