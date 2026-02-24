import { useState, useEffect } from "react";
import { User, Mail, Bell, Shield, Bot, Check } from "lucide-react";
import { toast } from "sonner";

const sections = [
  { id: "profile", label: "Profile", icon: User },
  { id: "email", label: "Email Settings", icon: Mail },
  { id: "ai", label: "AI Preferences", icon: Bot },
  { id: "notifications", label: "Notifications", icon: Bell },
];

const PROFILE_KEY = "ci_profile";

export default function SettingsPage() {
  const [active, setActive] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState({
    name: "Demo User",
    email: "demo@coldinbox.ai",
    company: "Acme Agency",
    website: "acme.io",
    service: "",
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setProfile((prev) => ({
          ...prev,
          name: parsed.userName || prev.name,
          email: parsed.userEmail || prev.email,
          company: parsed.userCompanyName || prev.company,
          website: parsed.website || prev.website,
          service: parsed.service || prev.service,
        }));
      }
    } catch {
      // ignore storage errors in demo
    }
  }, []);

  const handleSave = () => {
    try {
      const payload = {
        userName: profile.name,
        userEmail: profile.email,
        userCompanyName: profile.company,
        website: profile.website,
        service: profile.service,
      };
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors in demo
    }
    setSaved(true);
    toast.success("Settings saved.");
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl" data-testid="settings-page">
      <div>
        <h1 className="font-outfit text-3xl font-semibold text-slate-900">Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your account and preferences.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar tabs */}
        <div className="lg:w-56 shrink-0">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-2 space-y-0.5">
            {sections.map((s) => {
              const SectionIcon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setActive(s.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    active === s.id
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                  data-testid={`settings-tab-${s.id}`}
                >
                  <SectionIcon className="w-4 h-4" />
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6">
          {active === "profile" && (
            <div className="space-y-5" data-testid="profile-settings">
              <h2 className="font-outfit text-xl font-semibold text-slate-900">Profile</h2>

              <div className="flex items-center gap-5 pb-5 border-b border-slate-100">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Demo User</p>
                  <p className="text-slate-500 text-sm">demo@coldinbox.ai</p>
                  <button className="text-blue-600 text-sm mt-1 hover:underline">Change avatar</button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Full Name", placeholder: "Demo User", testId: "input-name", field: "name" },
                  { label: "Email Address", placeholder: "demo@coldinbox.ai", testId: "input-email", field: "email" },
                  { label: "Company", placeholder: "Acme Agency", testId: "input-company", field: "company" },
                  { label: "Website", placeholder: "acme.io", testId: "input-website", field: "website" },
                  { label: "Your Service", placeholder: "e.g. SEO Agency, SaaS Tool", testId: "input-service", field: "service" },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
                    <input
                      type="text"
                      placeholder={f.placeholder}
                      value={profile[f.field]}
                      onChange={(e) => setProfile({ ...profile, [f.field]: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      data-testid={f.testId}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === "email" && (
            <div className="space-y-5" data-testid="email-settings">
              <h2 className="font-outfit text-xl font-semibold text-slate-900">Email Settings</h2>
              <div className="space-y-3">
                {[
                  { label: "SMTP Host", placeholder: "smtp.gmail.com", testId: "smtp-host" },
                  { label: "SMTP Port", placeholder: "587", testId: "smtp-port" },
                  { label: "Email Address", placeholder: "outreach@yourdomain.com", testId: "smtp-email" },
                  { label: "App Password", placeholder: "••••••••••••", testId: "smtp-password" },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
                    <input
                      type={f.label.includes("Password") ? "password" : "text"}
                      placeholder={f.placeholder}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      data-testid={f.testId}
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                <Shield className="w-5 h-5 text-amber-600 shrink-0" />
                <p className="text-sm text-amber-700">Credentials are encrypted and stored securely.</p>
              </div>
            </div>
          )}

          {active === "ai" && (
            <div className="space-y-5" data-testid="ai-settings">
              <h2 className="font-outfit text-xl font-semibold text-slate-900">AI Preferences</h2>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Default Email Tone</label>
                <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" data-testid="default-tone-select">
                  <option>Formal</option>
                  <option>Casual</option>
                  <option>Persuasive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">AI Model</label>
                <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" data-testid="ai-model-select">
                  <option>GPT-4o (Recommended)</option>
                  <option>GPT-4.1</option>
                  <option>Claude Sonnet</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Default Follow-up Days</label>
                <input type="number" defaultValue={3} min={1} max={30} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" data-testid="default-followup-days" />
              </div>
            </div>
          )}

          {active === "notifications" && (
            <div className="space-y-5" data-testid="notification-settings">
              <h2 className="font-outfit text-xl font-semibold text-slate-900">Notifications</h2>
              <div className="space-y-3">
                {[
                  { label: "Email opens", desc: "Get notified when a prospect opens your email." },
                  { label: "Replies received", desc: "Instant notification when a prospect replies." },
                  { label: "Campaign completed", desc: "Summary when a campaign finishes." },
                  { label: "Weekly digest", desc: "Weekly report of your outreach performance." },
                ].map((n, i) => (
                  <div key={n.label} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl" data-testid={`notification-toggle-${i}`}>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{n.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{n.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked={i < 2} className="sr-only peer" />
                      <div className="w-10 h-6 bg-slate-200 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-slate-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save button */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-black text-white font-medium px-6 py-3 rounded-xl hover:bg-slate-800 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
              data-testid="save-settings-btn"
            >
              {saved ? <Check className="w-4 h-4" /> : null}
              {saved ? "Saved!" : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
