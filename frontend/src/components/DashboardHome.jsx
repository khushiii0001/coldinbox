import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Send, Search, Zap, CheckCircle2, Mail,
  TrendingUp, MessageSquare, RefreshCw, Clock, Reply,
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const PROFILE_KEY = "ci_profile";
const DEMO_MODE_KEY = "demoMode";

function isDemoMode() {
  try {
    return sessionStorage.getItem(DEMO_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

const DEMO_SNAPSHOT = {
  totalEmails14d: 648,
  totalReplies14d: 110,
  avgReplyRate14d: "17.0%",
  campaignsTracked: 3,
};

const DEMO_ACTIVITY = [
  { id: "demo-1", type: "website_audited", message: "Website audit completed for acme.io", created_at: new Date(Date.now() - 8 * 60000).toISOString() },
  { id: "demo-2", type: "email_sent", message: "Cold email sent to Jordan Lee", created_at: new Date(Date.now() - 21 * 60000).toISOString() },
  { id: "demo-3", type: "reply_received", message: "Reply received from Maria Garcia", created_at: new Date(Date.now() - 46 * 60000).toISOString() },
  { id: "demo-4", type: "follow_up_scheduled", message: "Follow-up scheduled for Day 3", created_at: new Date(Date.now() - 90 * 60000).toISOString() },
];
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

// ─── Main Component ────────────────────────────────────────────────────────
export default function DashboardHome() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [profile, setProfile] = useState(null);

  // Form state
  const [form, setForm] = useState({
    target_url: "",
    client_name: "",
    client_email: "",
    tone: "formal",
    follow_up_days: 3,
  });
  const [formState, setFormState] = useState("idle"); // idle | loading | success | error

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const normalized = {
          userId: parsed.userId || "",
          userName: parsed.userName || "",
          userEmail: parsed.userEmail || "",
          userCompanyName: parsed.userCompanyName || "",
          userWebsite: parsed.userWebsite || parsed.website || "",
          service: parsed.service || "",
        };
        setProfile(normalized);
      }
    } catch {
      setProfile(null);
    }
    if (!isDemoMode()) {
      fetchStats();
      fetchActivity();
    } else {
      setLoadingStats(false);
    }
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
    if (isDemoMode()) {
      toast.info("Sign up for a free trial to create and save campaigns.");
      return;
    }
    const userId = profile?.userId || "";
    const userEmail = profile?.userEmail || "";
    if (!userId && !userEmail) {
      setFormState("error");
      return;
    }
    setFormState("loading");

    try {
      const payload = {
        userId,
        userEmail,
        clientName: form.client_name,
        clientEmail: form.client_email,
        website: form.target_url,
        tone: form.tone,
        followUp: Number(form.follow_up_days),
      };

      await fetch(`${API}/outreach/generate-and-send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setFormState("success");

      axios.post(`${API}/campaigns`, {
        ...form,
        service: profile?.service || "",
        follow_up_days: parseInt(form.follow_up_days),
      }).then(() => {
        fetchStats();
        fetchActivity();
      }).catch(() => {});

    } catch (e) {
      console.error("Outreach error:", e);
      setFormState("error");
    }
  };

  const resetForm = () => {
    setFormState("idle");
    setForm({
      target_url: "",
      client_name: "",
      client_email: "",
      tone: "formal",
      follow_up_days: 3,
    });
  };

  const isDemo = isDemoMode();
  const statItems = isDemo
    ? [
        { label: "Total Emails Sent", value: DEMO_SNAPSHOT.totalEmails14d.toLocaleString(), icon: Mail, color: "#3b82f6", bg: "#eff6ff", testId: "stat-emails-sent" },
        { label: "Replies Received", value: DEMO_SNAPSHOT.totalReplies14d.toLocaleString(), icon: MessageSquare, color: "#10b981", bg: "#ecfdf5", testId: "stat-replies" },
        { label: "Open Rate", value: DEMO_SNAPSHOT.avgReplyRate14d, icon: TrendingUp, color: "#f59e0b", bg: "#fffbeb", testId: "stat-open-rate" },
        { label: "Active Campaigns", value: DEMO_SNAPSHOT.campaignsTracked, icon: RefreshCw, color: "#8b5cf6", bg: "#f5f3ff", testId: "stat-active-campaigns" },
        { label: "Leads Generated", value: DEMO_SNAPSHOT.totalReplies14d.toLocaleString(), icon: Zap, color: "#ef4444", bg: "#fef2f2", testId: "stat-leads" },
      ]
    : stats
      ? [
          { label: "Total Emails Sent", value: stats.total_sent.toLocaleString(), icon: Mail, color: "#3b82f6", bg: "#eff6ff", testId: "stat-emails-sent" },
          { label: "Replies Received", value: stats.replies.toLocaleString(), icon: MessageSquare, color: "#10b981", bg: "#ecfdf5", testId: "stat-replies" },
          { label: "Open Rate", value: `${stats.open_rate}%`, icon: TrendingUp, color: "#f59e0b", bg: "#fffbeb", testId: "stat-open-rate" },
          { label: "Active Campaigns", value: stats.active_campaigns, icon: RefreshCw, color: "#8b5cf6", bg: "#f5f3ff", testId: "stat-active-campaigns" },
          { label: "Leads Generated", value: stats.leads_generated.toLocaleString(), icon: Zap, color: "#ef4444", bg: "#fef2f2", testId: "stat-leads" },
        ]
      : [
          { label: "Total Emails Sent", value: "0", icon: Mail, color: "#3b82f6", bg: "#eff6ff", testId: "stat-emails-sent" },
          { label: "Replies Received", value: "0", icon: MessageSquare, color: "#10b981", bg: "#ecfdf5", testId: "stat-replies" },
          { label: "Open Rate", value: "0%", icon: TrendingUp, color: "#f59e0b", bg: "#fffbeb", testId: "stat-open-rate" },
          { label: "Active Campaigns", value: 0, icon: RefreshCw, color: "#8b5cf6", bg: "#f5f3ff", testId: "stat-active-campaigns" },
          { label: "Leads Generated", value: "0", icon: Zap, color: "#ef4444", bg: "#fef2f2", testId: "stat-leads" },
        ];

  const displayedActivity = isDemo ? DEMO_ACTIVITY : activity;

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
            {(formState === "idle" || formState === "loading") && (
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
                  disabled={formState === "loading"}
                  className="w-full bg-black text-white font-medium py-4 rounded-2xl hover:bg-slate-800 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:scale-100"
                  data-testid="submit-outreach-btn"
                >
                  {formState === "loading" ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                      />
                      Processing…
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      Generate Audit &amp; Send Email
                    </>
                  )}
                </button>
              </motion.form>
            )}

            {formState === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.45, ease: [0.21, 1.11, 0.81, 0.99] }}
                className="py-8 flex flex-col items-center text-center"
                data-testid="success-result"
              >
                {/* Animated checkmark ring */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, duration: 0.5, ease: [0.21, 1.11, 0.81, 0.99] }}
                  className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 relative"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.25, duration: 0.4, ease: [0.21, 1.11, 0.81, 0.99] }}
                    className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center"
                  >
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  </motion.div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.4 }}
                >
                  <h3 className="font-outfit font-semibold text-xl text-slate-900 mb-2">
                    Audit is being generated.
                  </h3>
                  <p className="text-slate-500 text-sm mb-8">
                    Email will be sent shortly.
                  </p>
                </motion.div>

                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                  onClick={resetForm}
                  className="bg-black text-white font-medium px-8 py-3.5 rounded-full hover:bg-slate-800 transition-all duration-300 hover:scale-105 active:scale-95"
                  data-testid="create-another-btn"
                >
                  Create Another Outreach
                </motion.button>
              </motion.div>
            )}

            {formState === "error" && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="py-8 flex flex-col items-center text-center"
                data-testid="error-state"
              >
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-5">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <Send className="w-5 h-5 text-red-500" />
                  </div>
                </div>
                <h3 className="font-outfit font-semibold text-lg text-slate-900 mb-2">
                  Something went wrong.
                </h3>
                <p className="text-slate-500 text-sm mb-6">Please check your profile in Settings and try again.</p>
                <button
                  onClick={resetForm}
                  className="bg-black text-white font-medium px-8 py-3.5 rounded-full hover:bg-slate-800 transition-all duration-300 hover:scale-105 active:scale-95"
                  data-testid="retry-btn"
                >
                  Try Again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 flex flex-col" data-testid="activity-feed">
          <h2 className="font-outfit text-lg font-semibold text-slate-900 mb-4">Activity Feed</h2>
          <div className="flex-1 space-y-3 overflow-y-auto max-h-[520px] pr-1">
            {displayedActivity.map((item) => {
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
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
