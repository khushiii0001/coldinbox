import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowRight } from "lucide-react";

const PROFILE_KEY = "ci_profile";
const TRIAL_USER_KEY = "trial_user";
const ONBOARDING_COMPLETE_KEY = "onboarding_complete";

export default function TrialSignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", company: "" });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      const hasUser = window.localStorage.getItem(TRIAL_USER_KEY);
      const onboardingDone = window.localStorage.getItem(ONBOARDING_COMPLETE_KEY) === "1";
      if (hasUser && onboardingDone) {
        navigate("/dashboard", { state: { trial: true } });
      }
    } catch (_) {}
  }, [navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email?.trim()) return;
    const name = form.name?.trim() || "User";
    const email = form.email.trim();
    const company = form.company?.trim() || "";
    try {
      const trialUser = { name, email, company };
      window.localStorage.setItem(TRIAL_USER_KEY, JSON.stringify(trialUser));
      window.localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          userName: name,
          userEmail: email,
          userCompanyName: company,
        })
      );
      window.localStorage.removeItem(ONBOARDING_COMPLETE_KEY);
    } catch (_) {}
    setSubmitted(true);
    navigate("/onboarding");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6" data-testid="trial-signup-page">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-medium mb-8">
          ← Back to home
        </Link>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.06)] p-8">
          <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-6">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-outfit text-2xl font-semibold text-slate-900 mb-1">Start your free trial</h1>
          <p className="text-slate-500 text-sm mb-6">Create an account to save campaigns and run real outreach.</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Name</label>
              <input
                type="text"
                placeholder="Your name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                data-testid="signup-name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email *</label>
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                data-testid="signup-email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Company (optional)</label>
              <input
                type="text"
                placeholder="Company name"
                value={form.company}
                onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                data-testid="signup-company"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-black text-white font-medium py-3.5 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
              data-testid="signup-submit"
            >
              {submitted ? "Redirecting…" : "Start free trial"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
