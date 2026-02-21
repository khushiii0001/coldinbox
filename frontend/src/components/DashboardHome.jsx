import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Search, Zap, CheckCircle2, Mail, Globe,
  TrendingUp, MessageSquare, RefreshCw, Clock, Reply,
} from "lucide-react";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// ─── Stat Card ─────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon: Icon, color, bg, testId }) => (
  <div
    className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.07)] transition-all duration-400"
    data-testid={testId}
  >
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: bg }}>
        <Icon className="w-4.5 h-4.5" style={{ width: 18, height: 18, color }} />
      </div>
    </div>
    <p className="font-outfit text-3xl font-semibold text-slate-900">{value}</p>
  </div>
);

// ─── Activity Icon helper ──────────────────────────────────────────────────
const activityMeta = {
  website_audited: { icon: Search, color: "#3b82f6", bg: "#eff6ff", label: "Website Audited" },
  email_sent: { icon: Mail, color: "#10b981", bg: "#ecfdf5", label: "Email Sent" },
  reply_received: { icon: Reply, color: "#8b5cf6", bg: "#f5f3ff", label: "Reply Received" },
  follow_up_scheduled: { icon: Clock, color: "#f59e0b", bg: "#fffbeb", label: "Follow-up Scheduled" },
};

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ─── Loading Steps Animation ───────────────────────────────────────────────
const steps = [
  { text: "Scanning website…", icon: Globe },
  { text: "Analyzing content…", icon: Search },
  { text: "Generating personalized email…", icon: Zap },
  { text: "Sending outreach…", icon: Send },
];

const LoadingSteps = ({ currentStep }) => (
  <div className="py-8 space-y-4" data-testid="loading-animation">
    {steps.map((step, i) => {
      const done = i < currentStep;
      const active = i === currentStep;
      return (
        <motion.div
          key={step.text}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: i <= currentStep ? 1 : 0.3, x: 0 }}
          transition={{ delay: i * 0.15, duration: 0.5 }}
          className="flex items-center gap-4"
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
              done ? "bg-green-100" : active ? "bg-blue-100" : "bg-slate-100"
            }`}
          >
            {done ? (
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            ) : (
              <step.icon className={`w-5 h-5 ${active ? "text-blue-600" : "text-slate-400"}`} />
            )}
          </div>
          <span
            className={`text-sm font-medium ${
              done ? "text-green-700 line-through decoration-green-400" : active ? "text-slate-900" : "text-slate-400"
            }`}
          >
            {step.text}
          </span>
          {active && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full ml-auto"
            />
          )}
        </motion.div>
      );
    })}
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────
export default function DashboardHome() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  // Form state
  const [form, setForm] = useState({
    service: "",
    target_url: "",
    client_name: "",
    client_email: "",
    tone: "formal",
    send_mode: "instant",
    follow_up_days: 3,
  });
  const [formState, setFormState] = useState("idle"); // idle | loading | success | error
  const [currentStep, setCurrentStep] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchActivity();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get(`${API}/dashboard/stats`);
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchActivity = async () => {
    try {
      const { data } = await axios.get(`${API}/activity`);
      setActivity(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormState("loading");
    setCurrentStep(0);

    // Animate loading steps
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) {
          clearInterval(stepInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 800);

    try {
      const { data } = await axios.post(`${API}/campaigns`, {
        ...form,
        follow_up_days: parseInt(form.follow_up_days),
      });
      clearInterval(stepInterval);
      setCurrentStep(steps.length);
      await new Promise((r) => setTimeout(r, 400));
      setResult(data);
      setFormState("success");
      toast.success("Audit generated & email sent!");
      fetchStats();
      fetchActivity();
    } catch (e) {
      clearInterval(stepInterval);
      setFormState("error");
      toast.error("Something went wrong. Please try again.");
    }
  };

  const resetForm = () => {
    setFormState("idle");
    setCurrentStep(0);
    setResult(null);
    setForm({
      service: "",
      target_url: "",
      client_name: "",
      client_email: "",
      tone: "formal",
      send_mode: "instant",
      follow_up_days: 3,
    });
  };

  const statItems = stats
    ? [
        { label: "Total Emails Sent", value: stats.total_sent.toLocaleString(), icon: Mail, color: "#3b82f6", bg: "#eff6ff", testId: "stat-emails-sent" },
        { label: "Replies Received", value: stats.replies.toLocaleString(), icon: MessageSquare, color: "#10b981", bg: "#ecfdf5", testId: "stat-replies" },
        { label: "Open Rate", value: `${stats.open_rate}%`, icon: TrendingUp, color: "#f59e0b", bg: "#fffbeb", testId: "stat-open-rate" },
        { label: "Active Campaigns", value: stats.active_campaigns, icon: RefreshCw, color: "#8b5cf6", bg: "#f5f3ff", testId: "stat-active-campaigns" },
        { label: "Leads Generated", value: stats.leads_generated.toLocaleString(), icon: Zap, color: "#ef4444", bg: "#fef2f2", testId: "stat-leads" },
      ]
    : [];

  return (
    <div className="space-y-8" data-testid="dashboard-home">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-outfit text-3xl font-semibold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Welcome back. Here's what's happening.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4" data-testid="stats-grid">
        {loadingStats
          ? Array(5).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 animate-pulse">
                <div className="h-3 bg-slate-100 rounded w-3/4 mb-4" />
                <div className="h-8 bg-slate-100 rounded w-1/2" />
              </div>
            ))
          : statItems.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Main grid: Form + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create New Outreach Form */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-8" data-testid="outreach-form-card">
          <h2 className="font-outfit text-2xl font-semibold text-slate-900 mb-1">Create New Outreach</h2>
          <p className="text-slate-500 text-sm mb-6">Fill in the details below and let AI do the rest.</p>

          <AnimatePresence mode="wait">
            {formState === "idle" && (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-4"
                data-testid="outreach-form"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Your Service</label>
                    <input
                      type="text"
                      placeholder="e.g. SEO Agency, SaaS Tool"
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      data-testid="input-service"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Target Website URL</label>
                    <input
                      type="text"
                      placeholder="e.g. acme.io"
                      value={form.target_url}
                      onChange={(e) => setForm({ ...form, target_url: e.target.value })}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      data-testid="input-target-url"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Client Name</label>
                    <input
                      type="text"
                      placeholder="e.g. John Smith"
                      value={form.client_name}
                      onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      data-testid="input-client-name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Client Email</label>
                    <input
                      type="email"
                      placeholder="john@acme.io"
                      value={form.client_email}
                      onChange={(e) => setForm({ ...form, client_email: e.target.value })}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      data-testid="input-client-email"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Tone</label>
                    <select
                      value={form.tone}
                      onChange={(e) => setForm({ ...form, tone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      data-testid="select-tone"
                    >
                      <option value="formal">Formal</option>
                      <option value="casual">Casual</option>
                      <option value="persuasive">Persuasive</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Send Mode</label>
                    <select
                      value={form.send_mode}
                      onChange={(e) => setForm({ ...form, send_mode: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      data-testid="select-send-mode"
                    >
                      <option value="instant">Instant</option>
                      <option value="sequence">Sequence</option>
                    </select>
                  </div>
                </div>

                <div className="w-full sm:w-1/2">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Follow-Up Days</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={form.follow_up_days}
                    onChange={(e) => setForm({ ...form, follow_up_days: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                    data-testid="input-follow-up-days"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-black text-white font-medium py-4 rounded-2xl hover:bg-slate-800 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 mt-2"
                  data-testid="submit-outreach-btn"
                >
                  <Zap className="w-4 h-4" />
                  Generate Audit &amp; Send Email
                </button>
              </motion.form>
            )}

            {formState === "loading" && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-4"
              >
                <div className="text-center mb-6">
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Zap className="w-7 h-7 text-blue-600" />
                  </div>
                  <p className="font-outfit font-semibold text-slate-900">Audit is being generated</p>
                  <p className="text-slate-500 text-sm">Email will be sent shortly.</p>
                </div>
                <LoadingSteps currentStep={currentStep} />
              </motion.div>
            )}

            {formState === "success" && result && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-4 space-y-5"
                data-testid="success-result"
              >
                <div className="text-center">
                  <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-7 h-7 text-green-600" />
                  </div>
                  <h3 className="font-outfit font-semibold text-lg text-slate-900">Email Sent Successfully!</h3>
                  <p className="text-slate-500 text-sm">Here's what was generated and sent.</p>
                </div>

                <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                  <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2">Website Audit</p>
                  <p className="text-slate-700 text-sm leading-relaxed" data-testid="audit-result">{result.audit_summary}</p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Subject</p>
                  <p className="text-slate-800 font-medium text-sm mb-3" data-testid="email-subject-result">{result.email_subject}</p>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Email Preview</p>
                  <p className="text-slate-700 text-sm leading-relaxed" data-testid="email-body-result">{result.email_preview}</p>
                </div>

                <button
                  onClick={resetForm}
                  className="w-full bg-black text-white font-medium py-3.5 rounded-2xl hover:bg-slate-800 transition-colors"
                  data-testid="create-another-btn"
                >
                  Create Another Outreach
                </button>
              </motion.div>
            )}

            {formState === "error" && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
                data-testid="error-state"
              >
                <p className="text-red-600 font-medium mb-3">Something went wrong.</p>
                <button
                  onClick={resetForm}
                  className="text-blue-600 text-sm underline"
                >
                  Try again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 flex flex-col" data-testid="activity-feed">
          <h2 className="font-outfit text-lg font-semibold text-slate-900 mb-4">Activity Feed</h2>
          <div className="flex-1 space-y-3 overflow-y-auto max-h-[520px] pr-1">
            {activity.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-8">No activity yet.</p>
            ) : (
              activity.map((item) => {
                const meta = activityMeta[item.type] || activityMeta.email_sent;
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors"
                    data-testid={`activity-item-${item.type}`}
                  >
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: meta.bg }}
                    >
                      <meta.icon className="w-4 h-4" style={{ color: meta.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 leading-snug">{item.message}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{timeAgo(item.created_at)}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
