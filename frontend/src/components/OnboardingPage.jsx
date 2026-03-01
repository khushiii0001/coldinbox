import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, Bot, Bell, ArrowRight, Check } from "lucide-react";

const PROFILE_KEY = "ci_profile";
const EMAIL_SETTINGS_KEY = "ci_email_settings";
const AI_PREFS_KEY = "ci_ai_preferences";
const NOTIFICATIONS_KEY = "ci_notifications";
const ONBOARDING_COMPLETE_KEY = "onboarding_complete";
const TRIAL_USER_KEY = "trial_user";

function hasTrialUser() {
  try {
    return !!window.localStorage.getItem(TRIAL_USER_KEY);
  } catch {
    return false;
  }
}

const STEPS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "email", label: "Email Settings", icon: Mail },
  { id: "ai", label: "AI Preferences", icon: Bot },
  { id: "notifications", label: "Notifications", icon: Bell },
];

const defaultProfile = { name: "", email: "", company: "", website: "", service: "" };
const defaultEmail = { smtpHost: "", smtpPort: "587", smtpEmail: "", smtpPassword: "" };
const defaultAi = { defaultTone: "formal", aiModel: "GPT-4o", followUpDays: 3 };
const defaultNotif = { emailOpens: true, repliesReceived: true, campaignCompleted: false, weeklyDigest: false };

function loadStorage(key, def) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? { ...def, ...JSON.parse(raw) } : def;
  } catch {
    return def;
  }
}

function saveStorage(key, data) {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch (_) {}
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const [profile, setProfile] = useState(defaultProfile);
  const [emailSettings, setEmailSettings] = useState(defaultEmail);
  const [aiPrefs, setAiPrefs] = useState(defaultAi);
  const [notifications, setNotifications] = useState(defaultNotif);

  useEffect(() => {
    try {
      if (!hasTrialUser()) {
        navigate("/signup");
        return;
      }
      if (window.localStorage.getItem(ONBOARDING_COMPLETE_KEY) === "1") {
        navigate("/dashboard", { state: { trial: true } });
      }
    } catch (_) {}
  }, [navigate]);

  useEffect(() => {
    const p = loadStorage(PROFILE_KEY, {});
    setProfile({
      name: p.userName ?? p.name ?? "",
      email: p.userEmail ?? p.email ?? "",
      company: p.userCompanyName ?? p.company ?? "",
      website: p.userWebsite ?? p.website ?? "",
      service: p.service ?? "",
    });
    setEmailSettings(loadStorage(EMAIL_SETTINGS_KEY, defaultEmail));
    setAiPrefs(loadStorage(AI_PREFS_KEY, defaultAi));
    setNotifications(loadStorage(NOTIFICATIONS_KEY, defaultNotif));
  }, []);

  const currentStep = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const handleNext = () => {
    if (currentStep.id === "profile") {
      const existing = loadStorage(PROFILE_KEY, {});
      saveStorage(PROFILE_KEY, {
        ...existing,
        userName: profile.name,
        userEmail: profile.email,
        userCompanyName: profile.company,
        userWebsite: profile.website,
        website: profile.website,
        service: profile.service,
      });
    } else if (currentStep.id === "email") {
      saveStorage(EMAIL_SETTINGS_KEY, emailSettings);
    } else if (currentStep.id === "ai") {
      saveStorage(AI_PREFS_KEY, aiPrefs);
    } else if (currentStep.id === "notifications") {
      saveStorage(NOTIFICATIONS_KEY, notifications);
      try {
        window.localStorage.setItem(ONBOARDING_COMPLETE_KEY, "1");
      } catch (_) {}
      navigate("/dashboard", { state: { trial: true } });
      return;
    }
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-6" data-testid="onboarding-page">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((s, i) => {
            const StepIcon = s.icon;
            const done = i < stepIndex;
            const active = i === stepIndex;
            return (
              <div key={s.id} className="flex flex-col items-center gap-1">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${active ? "bg-black text-white" : done ? "bg-green-100 text-green-700" : "bg-slate-200 text-slate-500"}`}
                >
                  {done ? <Check className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                </div>
                <span className="text-[10px] font-medium text-slate-500 hidden sm:block">{s.label}</span>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.06)] p-8">
          <h1 className="font-outfit text-xl font-semibold text-slate-900 mb-1">{currentStep.label}</h1>
          <p className="text-slate-500 text-sm mb-6">
            {currentStep.id === "profile" && "Your details for outreach and campaigns."}
            {currentStep.id === "email" && "SMTP settings for sending emails."}
            {currentStep.id === "ai" && "Default tone and follow-up behavior."}
            {currentStep.id === "notifications" && "Choose what to get notified about."}
          </p>

          {currentStep.id === "profile" && (
            <div className="space-y-4">
              {[
                { label: "Full Name", field: "name", placeholder: "Your name" },
                { label: "Email", field: "email", placeholder: "you@company.com", type: "email" },
                { label: "Company", field: "company", placeholder: "Company name" },
                { label: "Website", field: "website", placeholder: "yourdomain.com" },
                { label: "Your Service", field: "service", placeholder: "e.g. SEO Agency" },
              ].map((f) => (
                <div key={f.field}>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
                  <input
                    type={f.type || "text"}
                    value={profile[f.field]}
                    onChange={(e) => setProfile((p) => ({ ...p, [f.field]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                  />
                </div>
              ))}
            </div>
          )}

          {currentStep.id === "email" && (
            <div className="space-y-4">
              {[
                { label: "SMTP Host", field: "smtpHost", placeholder: "smtp.gmail.com" },
                { label: "SMTP Port", field: "smtpPort", placeholder: "587" },
                { label: "Email Address", field: "smtpEmail", placeholder: "outreach@yourdomain.com" },
                { label: "App Password", field: "smtpPassword", placeholder: "••••••••", type: "password" },
              ].map((f) => (
                <div key={f.field}>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
                  <input
                    type={f.type || "text"}
                    value={emailSettings[f.field]}
                    onChange={(e) => setEmailSettings((s) => ({ ...s, [f.field]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                  />
                </div>
              ))}
            </div>
          )}

          {currentStep.id === "ai" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Default Email Tone</label>
                <select
                  value={aiPrefs.defaultTone}
                  onChange={(e) => setAiPrefs((a) => ({ ...a, defaultTone: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                >
                  <option value="formal">Formal</option>
                  <option value="casual">Casual</option>
                  <option value="persuasive">Persuasive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">AI Model</label>
                <select
                  value={aiPrefs.aiModel}
                  onChange={(e) => setAiPrefs((a) => ({ ...a, aiModel: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                >
                  <option value="GPT-4o">GPT-4o (Recommended)</option>
                  <option value="GPT-4.1">GPT-4.1</option>
                  <option value="Claude Sonnet">Claude Sonnet</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Default Follow-up Days</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={aiPrefs.followUpDays}
                  onChange={(e) => setAiPrefs((a) => ({ ...a, followUpDays: Number(e.target.value) || 3 }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
              </div>
            </div>
          )}

          {currentStep.id === "notifications" && (
            <div className="space-y-3">
              {[
                { key: "emailOpens", label: "Email opens", desc: "When a prospect opens your email." },
                { key: "repliesReceived", label: "Replies received", desc: "When a prospect replies." },
                { key: "campaignCompleted", label: "Campaign completed", desc: "Summary when a campaign finishes." },
                { key: "weeklyDigest", label: "Weekly digest", desc: "Weekly outreach report." },
              ].map((n) => (
                <div key={n.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{n.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{n.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications[n.key]}
                      onChange={(e) => setNotifications((prev) => ({ ...prev, [n.key]: e.target.checked }))}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
                  </label>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleNext}
            className="w-full mt-8 bg-black text-white font-medium py-3.5 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            data-testid="onboarding-next"
          >
            {isLast ? "Go to Dashboard" : "Save & Continue"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
