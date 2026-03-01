import { useState, useEffect, useRef } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Mail, BarChart2, Settings, ChevronRight,
  Bell, Menu, X, User, Zap, LogOut,
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Mail, label: "Campaigns", path: "/dashboard/campaigns" },
  { icon: BarChart2, label: "Analytics", path: "/dashboard/analytics" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

const DEMO_MODE_KEY = "demoMode";
const PROFILE_KEY = "ci_profile";
const TRIAL_USER_KEY = "trial_user";
const ONBOARDING_COMPLETE_KEY = "onboarding_complete";
const AVATAR_KEY = "ci_avatar";
const AVATAR_UPDATED_EVENT = "ci-avatar-updated";

function getDisplayUser() {
  try {
    if (typeof window === "undefined") return { name: "Demo User", email: "demo@coldinbox.ai" };
    if (sessionStorage.getItem(DEMO_MODE_KEY) === "1") return { name: "Demo User", email: "demo@coldinbox.ai" };
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { name: p.userName || "User", email: p.userEmail || "" };
    }
    const trial = window.localStorage.getItem(TRIAL_USER_KEY);
    if (trial) {
      const t = JSON.parse(trial);
      return { name: t.name || "User", email: t.email || "" };
    }
  } catch (_) {}
  return { name: "Demo User", email: "demo@coldinbox.ai" };
}

export default function DashboardLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);
  const location = useLocation();
  const [displayUser, setDisplayUser] = useState(getDisplayUser);
  const [avatarUrl, setAvatarUrl] = useState(() => {
    try {
      return typeof window !== "undefined" ? window.localStorage.getItem(AVATAR_KEY) : null;
    } catch {
      return null;
    }
  });

  const refreshAvatar = () => {
    try {
      setAvatarUrl(window.localStorage.getItem(AVATAR_KEY));
    } catch (_) {}
  };

  useEffect(() => {
    refreshAvatar();
  }, [location.pathname]);

  useEffect(() => {
    const handler = () => refreshAvatar();
    window.addEventListener(AVATAR_UPDATED_EVENT, handler);
    return () => window.removeEventListener(AVATAR_UPDATED_EVENT, handler);
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    }
    if (profileDropdownOpen) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [profileDropdownOpen]);

  const handleSignOut = () => {
    try {
      window.localStorage.removeItem(TRIAL_USER_KEY);
      window.localStorage.removeItem(PROFILE_KEY);
      window.localStorage.removeItem(ONBOARDING_COMPLETE_KEY);
      window.localStorage.removeItem(AVATAR_KEY);
      sessionStorage.removeItem(DEMO_MODE_KEY);
    } catch (_) {}
    setProfileDropdownOpen(false);
    setAvatarUrl(null);
    setDisplayUser(getDisplayUser());
    navigate("/signup");
  };

  useEffect(() => {
    setDisplayUser(getDisplayUser());
  }, [location.pathname]);

  useEffect(() => {
    const state = location.state || {};
    if (state.demo === true) {
      try {
        sessionStorage.setItem(DEMO_MODE_KEY, "1");
      } catch (_) {}
    }
    if (state.trial === true) {
      try {
        sessionStorage.removeItem(DEMO_MODE_KEY);
      } catch (_) {}
    }
  }, [location.state]);

  const isActive = (path) =>
    path === "/dashboard"
      ? location.pathname === "/dashboard"
      : location.pathname.startsWith(path);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden" data-testid="dashboard-layout">
      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static z-30 flex flex-col h-full w-64 bg-white border-r border-slate-100 transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
        data-testid="sidebar"
      >
        {/* Logo */}
        <div className="p-6 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2.5" data-testid="sidebar-logo">
            <div className="w-8 h-8 bg-black rounded-xl flex items-center justify-center">
              <Mail className="w-4 h-4 text-white" />
            </div>
            <span className="font-outfit font-semibold text-slate-900">ColdInbox AI</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.path);
            const NavIcon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <NavIcon className={`w-4.5 h-4.5 ${active ? "text-white" : "text-slate-400 group-hover:text-slate-600"}`} style={{ width: 18, height: 18 }} />
                {item.label}
                {active && <ChevronRight className="w-3.5 h-3.5 ml-auto text-slate-400" />}
              </Link>
            );
          })}
        </nav>

        {/* Upgrade banner */}
        <div className="px-4 pb-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="font-outfit font-semibold text-slate-900 text-sm">Upgrade to Pro</span>
            </div>
            <p className="text-slate-500 text-xs mb-3 leading-relaxed">Unlock unlimited emails and advanced features.</p>
            <Link to="/#pricing" className="block w-full bg-blue-600 text-white text-xs font-medium py-2 rounded-xl hover:bg-blue-700 transition-colors text-center" data-testid="upgrade-btn">
              Upgrade Now
            </Link>
          </div>

          {/* User profile - click goes to Settings > Profile */}
          <div className="flex items-center gap-3 px-2 py-2">
            <Link to="/dashboard/settings" onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 flex-1 min-w-0 rounded-xl hover:bg-slate-50 transition-colors py-1 -my-1 px-1 -mx-1" data-testid="sidebar-profile-link">
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 overflow-hidden bg-gradient-to-br from-blue-500 to-blue-700">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-4 h-4 text-white" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{displayUser.name}</p>
                <p className="text-xs text-slate-400 truncate">{displayUser.email}</p>
              </div>
            </Link>
            <button type="button" className="text-slate-400 hover:text-slate-600 shrink-0 p-1" data-testid="logout-btn">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header */}
        <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between shrink-0">
          <button
            className="md:hidden text-slate-600"
            onClick={() => setSidebarOpen(true)}
            data-testid="mobile-sidebar-toggle"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-colors" data-testid="notifications-btn">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
            </button>
            <div className="relative" ref={profileDropdownRef}>
              <button
                type="button"
                onClick={() => setProfileDropdownOpen((o) => !o)}
                className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-500 to-blue-700 text-white hover:opacity-90 transition-opacity shrink-0"
                data-testid="header-profile-btn"
                aria-expanded={profileDropdownOpen}
                aria-haspopup="true"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </button>
              {profileDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl border border-slate-100 shadow-lg py-1 z-50" data-testid="profile-dropdown">
                  <Link
                    to="/dashboard/settings"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                    data-testid="dropdown-profile"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 text-left"
                    data-testid="dropdown-signout"
                  >
                    <LogOut className="w-4 h-4 text-slate-400" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
