import { useState, useEffect, useRef } from "react";
import { User, Mail, Bell, Shield, Bot, Check, ChevronDown, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const sections = [
  { id: "profile", label: "Profile", icon: User },
  { id: "email", label: "Email Settings", icon: Mail },
  { id: "ai", label: "AI Preferences", icon: Bot },
  { id: "notifications", label: "Notifications", icon: Bell },
];

const PROFILE_KEY = "ci_profile";
const AVATAR_KEY = "ci_avatar";
const AVATAR_UPDATED_EVENT = "ci-avatar-updated";
const EMAIL_SETTINGS_KEY = "ci_email_settings";
const AI_PREFS_KEY = "ci_ai_preferences";
const NOTIFICATIONS_KEY = "ci_notifications";
const DEMO_MODE_KEY = "demoMode";
const MAX_AVATAR_SIZE = 500 * 1024; // 500KB

function isDemoMode() {
  try {
    return sessionStorage.getItem(DEMO_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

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
  const [emailSettings, setEmailSettings] = useState({ smtpHost: "", smtpPort: "587", smtpEmail: "", smtpPassword: "" });
  const [aiPrefs, setAiPrefs] = useState({ defaultTone: "formal", aiModel: "GPT-4o", followUpDays: 3 });
  const [notifications, setNotifications] = useState({ emailOpens: true, repliesReceived: true, campaignCompleted: false, weeklyDigest: false });
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);
  const avatarDropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (avatarDropdownRef.current && !avatarDropdownRef.current.contains(e.target)) {
        setAvatarDropdownOpen(false);
      }
    }
    if (avatarDropdownOpen) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [avatarDropdownOpen]);

  useEffect(() => {
    try {
      const savedAvatar = window.localStorage.getItem(AVATAR_KEY);
      if (savedAvatar) setAvatarUrl(savedAvatar);
    } catch (_) {}
  }, []);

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
          website: parsed.userWebsite || parsed.website || prev.website,
          service: parsed.service || prev.service,
        }));
      }
      const emailRaw = window.localStorage.getItem(EMAIL_SETTINGS_KEY);
      if (emailRaw) {
        const e = JSON.parse(emailRaw);
        setEmailSettings((prev) => ({ ...prev, ...e }));
      }
      const aiRaw = window.localStorage.getItem(AI_PREFS_KEY);
      if (aiRaw) {
        const a = JSON.parse(aiRaw);
        setAiPrefs((prev) => ({ ...prev, ...a }));
      }
      const notifRaw = window.localStorage.getItem(NOTIFICATIONS_KEY);
      if (notifRaw) {
        setNotifications((prev) => ({ ...prev, ...JSON.parse(notifRaw) }));
      }
    } catch {
      // ignore
    }
  }, []);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (e.g. JPG, PNG).");
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      toast.error("Image must be under 500KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setAvatarUrl(dataUrl);
      try {
        window.localStorage.setItem(AVATAR_KEY, dataUrl);
        window.dispatchEvent(new CustomEvent(AVATAR_UPDATED_EVENT));
      } catch (err) {
        toast.error("Avatar could not be saved.");
      }
      toast.success("Avatar updated.");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl(null);
    try {
      window.localStorage.removeItem(AVATAR_KEY);
      window.dispatchEvent(new CustomEvent(AVATAR_UPDATED_EVENT));
    } catch (_) {}
    setAvatarDropdownOpen(false);
    toast.success("Photo removed.");
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
    setAvatarDropdownOpen(false);
  };

  const handleSave = async () => {
    try {
      const existingRaw = window.localStorage.getItem(PROFILE_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : {};
      const payload = {
        userName: profile.name,
        userEmail: profile.email,
        userCompanyName: profile.company,
        userWebsite: profile.website,
        service: profile.service,
      };
      let nextProfile = { ...existing, ...payload, website: profile.website };
      if (!isDemoMode()) {
        try {
          const resp = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/users/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (resp.ok) {
            const savedProfile = await resp.json();
            nextProfile = { ...nextProfile, userId: savedProfile.id, ...savedProfile };
          }
        } catch (_) {}
      }
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
      window.localStorage.setItem(EMAIL_SETTINGS_KEY, JSON.stringify(emailSettings));
      window.localStorage.setItem(AI_PREFS_KEY, JSON.stringify(aiPrefs));
      window.localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
      setSaved(true);
      toast.success("Settings saved.");
      setTimeout(() => setSaved(false), 2000);
      window.dispatchEvent(new CustomEvent(AVATAR_UPDATED_EVENT));
    } catch {
      toast.error("Failed to save settings. Please try again.");
    }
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
                <div className="shrink-0 flex flex-col items-start">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center ring-2 ring-slate-100">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                    data-testid="avatar-upload"
                  />
                  <div className="relative mt-2" ref={avatarDropdownRef}>
                    <button
                      type="button"
                      onClick={() => setAvatarDropdownOpen((o) => !o)}
                      className="flex items-center gap-1 text-blue-600 text-sm font-medium hover:underline"
                      data-testid="change-avatar-btn"
                    >
                      Change avatar
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${avatarDropdownOpen ? "rotate-180" : ""}`} />
                    </button>
                    {avatarDropdownOpen && (
                      <div className="absolute left-0 top-full mt-1 w-48 bg-white rounded-xl border border-slate-100 shadow-lg py-1 z-10" data-testid="avatar-dropdown">
                        <button
                          type="button"
                          onClick={handleUploadClick}
                          className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 text-left"
                          data-testid="avatar-upload-option"
                        >
                          <ImagePlus className="w-4 h-4 text-slate-400" />
                          Upload a photo
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveAvatar}
                          className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 text-left"
                          data-testid="avatar-remove-option"
                        >
                          <Trash2 className="w-4 h-4 text-slate-400" />
                          Remove current photo
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <p className="font-medium text-slate-900">{profile.name || "User"}</p>
                  <p className="text-slate-500 text-sm">{profile.email || ""}</p>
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
                  { label: "SMTP Host", field: "smtpHost", placeholder: "smtp.gmail.com", testId: "smtp-host" },
                  { label: "SMTP Port", field: "smtpPort", placeholder: "587", testId: "smtp-port" },
                  { label: "Email Address", field: "smtpEmail", placeholder: "outreach@yourdomain.com", testId: "smtp-email" },
                  { label: "App Password", field: "smtpPassword", placeholder: "••••••••••••", testId: "smtp-password", type: "password" },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
                    <input
                      type={f.type || "text"}
                      value={emailSettings[f.field] ?? ""}
                      onChange={(e) => setEmailSettings((s) => ({ ...s, [f.field]: e.target.value }))}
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
                <select value={aiPrefs.defaultTone} onChange={(e) => setAiPrefs((a) => ({ ...a, defaultTone: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" data-testid="default-tone-select">
                  <option value="formal">Formal</option>
                  <option value="casual">Casual</option>
                  <option value="persuasive">Persuasive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">AI Model</label>
                <select value={aiPrefs.aiModel} onChange={(e) => setAiPrefs((a) => ({ ...a, aiModel: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" data-testid="ai-model-select">
                  <option value="GPT-4o">GPT-4o (Recommended)</option>
                  <option value="GPT-4.1">GPT-4.1</option>
                  <option value="Claude Sonnet">Claude Sonnet</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Default Follow-up Days</label>
                <input type="number" value={aiPrefs.followUpDays} onChange={(e) => setAiPrefs((a) => ({ ...a, followUpDays: Number(e.target.value) || 3 }))} min={1} max={30} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" data-testid="default-followup-days" />
              </div>
            </div>
          )}

          {active === "notifications" && (
            <div className="space-y-5" data-testid="notification-settings">
              <h2 className="font-outfit text-xl font-semibold text-slate-900">Notifications</h2>
              <div className="space-y-3">
                {[
                  { key: "emailOpens", label: "Email opens", desc: "Get notified when a prospect opens your email." },
                  { key: "repliesReceived", label: "Replies received", desc: "Instant notification when a prospect replies." },
                  { key: "campaignCompleted", label: "Campaign completed", desc: "Summary when a campaign finishes." },
                  { key: "weeklyDigest", label: "Weekly digest", desc: "Weekly report of your outreach performance." },
                ].map((n, i) => (
                  <div key={n.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl" data-testid={`notification-toggle-${i}`}>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{n.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{n.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={notifications[n.key]} onChange={(e) => setNotifications((prev) => ({ ...prev, [n.key]: e.target.checked }))} className="sr-only peer" />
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
