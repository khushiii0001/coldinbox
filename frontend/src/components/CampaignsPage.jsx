import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Trash2, Plus, Mail, ExternalLink, Search } from "lucide-react";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const statusStyle = {
  active: { color: "#10b981", bg: "#ecfdf5", label: "Active" },
  completed: { color: "#3b82f6", bg: "#eff6ff", label: "Completed" },
  pending: { color: "#f59e0b", bg: "#fffbeb", label: "Pending" },
};

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const { data } = await axios.get(`${API}/campaigns`);
      setCampaigns(data);
    } catch (e) {
      toast.error("Failed to load campaigns.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await axios.delete(`${API}/campaigns/${id}`);
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      toast.success("Campaign deleted.");
    } catch (e) {
      toast.error("Failed to delete campaign.");
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = campaigns.filter(
    (c) =>
      c.target_url.toLowerCase().includes(search.toLowerCase()) ||
      c.client_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6" data-testid="campaigns-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-outfit text-3xl font-semibold text-slate-900">Campaigns</h1>
          <p className="text-slate-500 text-sm mt-1">{campaigns.length} total campaigns</p>
        </div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 bg-black text-white font-medium px-5 py-2.5 rounded-full hover:bg-slate-800 transition-all duration-300 hover:scale-105 active:scale-95 text-sm"
          data-testid="new-campaign-btn"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search campaigns..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
          data-testid="campaigns-search"
        />
      </div>

      {/* Campaign cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse">
              <div className="h-4 bg-slate-100 rounded w-3/4 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-1/2 mb-6" />
              <div className="grid grid-cols-3 gap-2">
                {Array(3).fill(0).map((__, j) => (
                  <div key={j} className="h-12 bg-slate-50 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100">
          <Mail className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="font-outfit font-medium text-slate-600 mb-1">No campaigns found</p>
          <p className="text-slate-400 text-sm mb-6">
            {search ? "Try a different search term." : "Create your first campaign to get started."}
          </p>
          {!search && (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 bg-black text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-slate-800 transition-colors"
            >
              <Plus className="w-4 h-4" /> New Campaign
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const s = statusStyle[c.status] || statusStyle.pending;
            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.07)] transition-all duration-400 p-6 flex flex-col"
                data-testid={`campaign-card-${c.id}`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <a
                        href={`https://${c.target_url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-outfit font-semibold text-slate-900 text-base hover:text-blue-600 transition-colors flex items-center gap-1 truncate"
                      >
                        {c.target_url}
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-40" />
                      </a>
                    </div>
                    <p className="text-sm text-slate-500 truncate">{c.client_name} &bull; {c.client_email}</p>
                  </div>
                  <span
                    className="ml-2 px-2.5 py-1 rounded-full text-xs font-medium shrink-0"
                    style={{ background: s.bg, color: s.color }}
                    data-testid={`campaign-status-${c.id}`}
                  >
                    {s.label}
                  </span>
                </div>

                {/* Service & tone */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-2.5 py-1 bg-slate-50 rounded-lg text-xs text-slate-600 font-medium">{c.service}</span>
                  <span className="px-2.5 py-1 bg-slate-50 rounded-lg text-xs text-slate-600 font-medium capitalize">{c.tone}</span>
                  <span className="px-2.5 py-1 bg-slate-50 rounded-lg text-xs text-slate-600 font-medium capitalize">{c.send_mode}</span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {[
                    { label: "Sent", value: c.emails_sent.toLocaleString() },
                    { label: "Replies", value: c.replies },
                    { label: "Open Rate", value: c.open_rate > 0 ? `${c.open_rate}%` : "–" },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-slate-50 rounded-xl p-3 text-center">
                      <p className="font-outfit font-semibold text-slate-900 text-sm">{stat.value}</p>
                      <p className="text-slate-400 text-[11px] mt-0.5">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                  <p className="text-xs text-slate-400">{timeAgo(c.created_at)}</p>
                  <button
                    onClick={() => handleDelete(c.id)}
                    disabled={deletingId === c.id}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
                    data-testid={`delete-campaign-${c.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
