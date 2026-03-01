import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  Mail,
  MessageSquare,
  TrendingUp,
  Send,
  Reply,
  ExternalLink,
  BarChart2,
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DEMO_CAMPAIGNS_BY_ID = {
  "demo-acme": {
    id: "demo-acme",
    target_url: "acme.io",
    client_name: "Jordan Lee",
    client_email: "jordan@acme.io",
    service: "SEO Agency",
    tone: "formal",
    send_mode: "sequence",
    emails_sent: 847,
    replies: 124,
    open_rate: 68.4,
    status: "active",
    created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
  },
  "demo-techflow": {
    id: "demo-techflow",
    target_url: "techflow.co",
    client_name: "Alex Chen",
    client_email: "alex@techflow.co",
    service: "SaaS Growth Agency",
    tone: "casual",
    send_mode: "sequence",
    emails_sent: 432,
    replies: 67,
    open_rate: 54.2,
    status: "active",
    created_at: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  "demo-shopify": {
    id: "demo-shopify",
    target_url: "shopify-brand.com",
    client_name: "Maria Garcia",
    client_email: "maria@shopify-brand.com",
    service: "E-commerce Consulting",
    tone: "persuasive",
    send_mode: "sequence",
    emails_sent: 1200,
    replies: 198,
    open_rate: 72.1,
    status: "completed",
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  "demo-blogmaster": {
    id: "demo-blogmaster",
    target_url: "blogmaster.dev",
    client_name: "Sam Kim",
    client_email: "sam@blogmaster.dev",
    service: "Content Agency",
    tone: "formal",
    send_mode: "sequence",
    emails_sent: 321,
    replies: 45,
    open_rate: 49.8,
    status: "active",
    created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  "demo-adtech": {
    id: "demo-adtech",
    target_url: "adtech.co",
    client_name: "Chris Park",
    client_email: "chris@adtech.co",
    service: "Performance Marketing",
    tone: "casual",
    send_mode: "sequence",
    emails_sent: 0,
    replies: 0,
    open_rate: 0,
    status: "pending",
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  "demo-growthlabs": {
    id: "demo-growthlabs",
    target_url: "growthlabs.io",
    client_name: "Taylor Reed",
    client_email: "taylor@growthlabs.io",
    service: "Growth Consulting",
    tone: "persuasive",
    send_mode: "sequence",
    emails_sent: 556,
    replies: 89,
    open_rate: 61.2,
    status: "active",
    created_at: new Date(Date.now() - 18 * 86400000).toISOString(),
  },
  "demo-cloudbase": {
    id: "demo-cloudbase",
    target_url: "cloudbase.com",
    client_name: "Jamie Fox",
    client_email: "jamie@cloudbase.com",
    service: "Cloud Migration",
    tone: "formal",
    send_mode: "sequence",
    emails_sent: 210,
    replies: 32,
    open_rate: 52.0,
    status: "active",
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  "demo-designco": {
    id: "demo-designco",
    target_url: "designco.studio",
    client_name: "Riley Morgan",
    client_email: "riley@designco.studio",
    service: "Design Agency",
    tone: "casual",
    send_mode: "sequence",
    emails_sent: 445,
    replies: 71,
    open_rate: 58.5,
    status: "completed",
    created_at: new Date(Date.now() - 25 * 86400000).toISOString(),
  },
  "demo-dataflow": {
    id: "demo-dataflow",
    target_url: "dataflow.ai",
    client_name: "Casey Wu",
    client_email: "casey@dataflow.ai",
    service: "Data Analytics",
    tone: "formal",
    send_mode: "sequence",
    emails_sent: 678,
    replies: 112,
    open_rate: 65.3,
    status: "active",
    created_at: new Date(Date.now() - 12 * 86400000).toISOString(),
  },
};

function getDemoEmailHistory(campaignId, campaign) {
  const name = campaign?.client_name || "Client";
  const url = campaign?.target_url || "site";
  const base = [
    {
      type: "sent",
      subject: `Quick growth opportunity for ${url}`,
      body: `Hi ${name}, I came across ${url} and noticed a few exciting growth opportunities that align with our work. We've helped similar companies improve conversion and SEO performance. Would you be open to a 15-minute call this week to explore if there's a fit?`,
      date: new Date(Date.now() - 14 * 86400000).toISOString(),
    },
    {
      type: "received",
      subject: `Re: Quick growth opportunity for ${url}`,
      body: `Thanks for reaching out. We're currently evaluating partners. Can you send over a short case study and pricing?`,
      date: new Date(Date.now() - 12 * 86400000).toISOString(),
    },
    {
      type: "sent",
      subject: `Case study + next steps`,
      body: `Hi ${name}, attached a one-pager with two case studies relevant to your space. Our typical engagement starts with a discovery call—happy to slot in Thursday or Friday if either works. Best,`,
      date: new Date(Date.now() - 11 * 86400000).toISOString(),
    },
    {
      type: "received",
      subject: `Re: Case study + next steps`,
      body: `Let's do Thursday 2pm. I'll send a calendar invite.`,
      date: new Date(Date.now() - 10 * 86400000).toISOString(),
    },
    {
      type: "sent",
      subject: `Confirmed – Thursday 2pm`,
      body: `Sounds good, ${name}. Talk then.`,
      date: new Date(Date.now() - 10 * 86400000).toISOString(),
    },
  ];
  return base.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function formatEmailDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now - d) / 86400000);
  if (diffDays === 0) return `Today ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  if (diffDays === 1) return `Yesterday ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  if (diffDays < 7) return `${diffDays} days ago`;
  return d.toLocaleDateString();
}

const statusStyle = {
  active: { color: "#10b981", bg: "#ecfdf5", label: "Active" },
  completed: { color: "#3b82f6", bg: "#eff6ff", label: "Completed" },
  pending: { color: "#f59e0b", bg: "#fffbeb", label: "Pending" },
};

export default function CampaignDetailPage() {
  const { campaignId } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [emailHistory, setEmailHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isDemo = String(campaignId).startsWith("demo-");
    if (isDemo && DEMO_CAMPAIGNS_BY_ID[campaignId]) {
      const c = DEMO_CAMPAIGNS_BY_ID[campaignId];
      setCampaign(c);
      setEmailHistory(getDemoEmailHistory(campaignId, c));
      setLoading(false);
      return;
    }
    axios
      .get(`${API}/campaigns`)
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : [];
        const found = list.find((c) => c.id === campaignId);
        if (found) {
          setCampaign(found);
          setEmailHistory([]);
        } else {
          setCampaign(null);
        }
      })
      .catch(() => {
        if (DEMO_CAMPAIGNS_BY_ID[campaignId]) {
          setCampaign(DEMO_CAMPAIGNS_BY_ID[campaignId]);
          setEmailHistory(getDemoEmailHistory(campaignId, DEMO_CAMPAIGNS_BY_ID[campaignId]));
        } else {
          setCampaign(null);
        }
      })
      .finally(() => setLoading(false));
  }, [campaignId]);

  if (loading) {
    return (
      <div className="space-y-6" data-testid="campaign-detail-page">
        <div className="h-8 w-48 bg-slate-100 rounded animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 animate-pulse h-24" />
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse h-64" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="space-y-6" data-testid="campaign-detail-page">
        <Link
          to="/dashboard/campaigns"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Campaigns
        </Link>
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <Mail className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="font-outfit font-medium text-slate-600">Campaign not found.</p>
          <Link to="/dashboard/campaigns" className="text-blue-600 text-sm mt-2 inline-block hover:underline">
            Back to list
          </Link>
        </div>
      </div>
    );
  }

  const status = statusStyle[campaign.status] || statusStyle.pending;
  const summaryCards = [
    { label: "Emails Sent", value: (campaign.emails_sent ?? 0).toLocaleString(), Icon: Mail, color: "#3b82f6", bg: "#eff6ff" },
    { label: "Replies", value: campaign.replies ?? 0, Icon: MessageSquare, color: "#10b981", bg: "#ecfdf5" },
    { label: "Open Rate", value: (campaign.open_rate ?? 0) > 0 ? `${campaign.open_rate}%` : "–", Icon: TrendingUp, color: "#f59e0b", bg: "#fffbeb" },
    { label: "Status", value: status.label, Icon: BarChart2, color: status.color, bg: status.bg },
  ];

  return (
    <div className="space-y-8" data-testid="campaign-detail-page">
      <Link
        to="/dashboard/campaigns"
        className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-medium"
        data-testid="back-to-campaigns"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Campaigns
      </Link>

      {/* Campaign header */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <a
              href={`https://${campaign.target_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-outfit text-2xl font-semibold text-slate-900 hover:text-blue-600 flex items-center gap-2"
            >
              {campaign.target_url}
              <ExternalLink className="w-4 h-4" />
            </a>
            <p className="text-slate-500 mt-1">
              {campaign.client_name} &bull; {campaign.client_email}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="px-2.5 py-1 bg-slate-100 rounded-lg text-xs text-slate-600 font-medium">{campaign.service}</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: status.bg, color: status.color }}>
                {status.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats row (individual dashboard) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const IconComp = card.Icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
              data-testid={`campaign-stat-${card.label.replace(/\s/g, "-").toLowerCase()}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: card.bg }}>
                  <IconComp style={{ width: 16, height: 16, color: card.color }} />
                </div>
              </div>
              <p className="font-outfit text-xl font-semibold text-slate-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Email history */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="font-outfit text-lg font-semibold text-slate-900">Email history</h2>
          <p className="text-slate-500 text-sm mt-0.5">Messages you sent and replies from {campaign.client_name}</p>
        </div>
        <div className="divide-y divide-slate-50">
          {emailHistory.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-400 text-sm">No email history for this campaign yet.</div>
          ) : (
            emailHistory.map((email, i) => (
              <div
                key={i}
                className={`px-6 py-5 ${email.type === "sent" ? "bg-blue-50/30" : "bg-slate-50/50"}`}
                data-testid={`email-${email.type}-${i}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {email.type === "sent" ? (
                    <Send className="w-4 h-4 text-blue-600 shrink-0" />
                  ) : (
                    <Reply className="w-4 h-4 text-green-600 shrink-0" />
                  )}
                  <span className="text-xs font-medium text-slate-500">
                    {email.type === "sent" ? "You sent" : `${campaign.client_name} replied`}
                  </span>
                  <span className="text-xs text-slate-400 ml-auto">{formatEmailDate(email.date)}</span>
                </div>
                <p className="font-medium text-slate-900 text-sm mb-1">{email.subject}</p>
                <p className="text-slate-600 text-sm whitespace-pre-wrap">{email.body}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
