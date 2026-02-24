import { useState, useEffect } from "react";
import axios from "axios";
import { TrendingUp, Mail, MessageSquare, BarChart2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const COLORS = ["#3b82f6", "#60a5fa", "#cbd5e1"];

// Demo fallback data for analytics when backend is not available
const DEMO_CHART = [
  { date: "Jan 01", emails: 80, replies: 14 },
  { date: "Jan 02", emails: 96, replies: 16 },
  { date: "Jan 03", emails: 72, replies: 11 },
  { date: "Jan 04", emails: 104, replies: 18 },
  { date: "Jan 05", emails: 91, replies: 15 },
  { date: "Jan 06", emails: 110, replies: 19 },
  { date: "Jan 07", emails: 95, replies: 17 },
];

const DEMO_PIE = [
  { name: "Replied", value: 22 },
  { name: "Opened", value: 48 },
  { name: "No Opens", value: 30 },
];

const DEMO_CAMPAIGNS = [
  {
    id: "demo-acme",
    target_url: "acme.io",
    client_name: "Jordan Lee",
    emails_sent: 847,
    replies: 124,
    open_rate: 68.4,
    status: "active",
  },
  {
    id: "demo-techflow",
    target_url: "techflow.co",
    client_name: "Alex Chen",
    emails_sent: 432,
    replies: 67,
    open_rate: 54.2,
    status: "active",
  },
  {
    id: "demo-shopify",
    target_url: "shopify-brand.com",
    client_name: "Maria Garcia",
    emails_sent: 1200,
    replies: 198,
    open_rate: 72.1,
    status: "completed",
  },
];

// ─── Simple SVG Line Chart ────────────────────────────────────────────────────
function LineChartCustom({ data }) {
  const [hovered, setHovered] = useState(null);
  if (!data.length) return null;

  const emailVals = data.map((d) => d.emails);
  const maxVal = Math.max(...emailVals, 1);
  const W = 600;
  const H = 200;
  const padL = 40;
  const padR = 16;
  const padT = 12;
  const padB = 32;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  const pointX = (i) => padL + (i / (data.length - 1)) * chartW;
  const pointY = (v) => padT + chartH - (v / maxVal) * chartH;

  const emailPath = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${pointX(i)} ${pointY(d.emails)}`)
    .join(" ");
  const replyPath = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${pointX(i)} ${pointY(d.replies)}`)
    .join(" ");

  const tickIdxs = [0, 3, 6, 9, 12, 13].filter((i) => i < data.length);

  return (
    <div className="relative w-full" style={{ height: H }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-full"
        style={{ overflow: "visible" }}
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + t * chartH;
          const val = Math.round(maxVal * (1 - t));
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#f1f5f9" strokeWidth="1" />
              <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">{val}</text>
            </g>
          );
        })}

        {/* X labels */}
        {tickIdxs.map((i) => (
          <text key={i} x={pointX(i)} y={H - 6} textAnchor="middle" fontSize="10" fill="#94a3b8">
            {data[i] ? data[i].date : ""}
          </text>
        ))}

        {/* Reply line (dashed) */}
        <path d={replyPath} fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" strokeLinejoin="round" />

        {/* Email line */}
        <path d={emailPath} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Hover dots */}
        {hovered !== null && (
          <>
            <circle cx={pointX(hovered)} cy={pointY(data[hovered].emails)} r="5" fill="#3b82f6" />
            <circle cx={pointX(hovered)} cy={pointY(data[hovered].replies)} r="4" fill="#10b981" />
            <line x1={pointX(hovered)} y1={padT} x2={pointX(hovered)} y2={padT + chartH} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 2" />
          </>
        )}

        {/* Invisible hover zones */}
        {data.map((d, i) => (
          <rect
            key={i}
            x={pointX(i) - chartW / (2 * (data.length - 1))}
            y={padT}
            width={chartW / (data.length - 1)}
            height={chartH}
            fill="transparent"
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            style={{ cursor: "crosshair" }}
          />
        ))}
      </svg>

      {/* Tooltip */}
      {hovered !== null && data[hovered] && (
        <div
          className="absolute bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-lg pointer-events-none text-xs z-10"
          style={{
            left: `${(pointX(hovered) / W) * 100}%`,
            top: "10%",
            transform: "translateX(-50%)",
          }}
        >
          <p className="font-medium text-slate-700 mb-1">{data[hovered].date}</p>
          <p className="text-blue-600">Emails: {data[hovered].emails}</p>
          <p className="text-green-600">Replies: {data[hovered].replies}</p>
        </div>
      )}
    </div>
  );
}

// ─── Simple Bar Chart (demo friendly) ─────────────────────────────────────────
function BarChartCustom({ data }) {
  const bars = (data || []).slice(-7);
  if (!bars.length) return null;
  const maxVal = Math.max(...bars.map((d) => d.emails || 0), 1);

  return (
    <div className="flex items-end gap-2 h-52" data-testid="bar-chart">
      {bars.map((d) => {
        const emailH = `${((d.emails || 0) / maxVal) * 100}%`;
        const replyH = `${((d.replies || 0) / maxVal) * 100}%`;
        return (
          <div key={d.date} className="flex-1 min-w-0 flex flex-col items-center gap-2">
            <div className="w-full h-44 flex items-end gap-1">
              <div className="flex-1 bg-blue-500/80 rounded-t-md" style={{ height: emailH }} />
              <div className="flex-1 bg-green-500/80 rounded-t-md" style={{ height: replyH }} />
            </div>
            <span className="text-[10px] text-slate-400 truncate w-full text-center">{d.date}</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── CSS Donut Chart ─────────────────────────────────────────────────────────
function DonutChart({ data }) {
  if (!data.length) return null;
  let cumulative = 0;
  const gradientParts = data.map((d, i) => {
    const start = cumulative;
    cumulative += d.value;
    return `${COLORS[i]} ${start}% ${cumulative}%`;
  });

  return (
    <div className="flex items-center gap-6" data-testid="donut-chart">
      <div className="relative w-32 h-32 shrink-0">
        <div
          className="w-full h-full rounded-full"
          style={{ background: `conic-gradient(${gradientParts.join(", ")})` }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 bg-white rounded-full flex flex-col items-center justify-center">
            <span className="font-outfit font-semibold text-lg text-slate-900 leading-none">
              {data[0] ? data[0].value : 0}%
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5">Replied</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 flex-1">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i] }} />
              <span className="text-sm text-slate-600">{d.name}</span>
            </div>
            <span className="text-sm font-semibold text-slate-900">{d.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Status helpers ───────────────────────────────────────────────────────────
const statusColor = (s) =>
  s === "active" ? "#10b981" : s === "completed" ? "#3b82f6" : "#f59e0b";
const statusBg = (s) =>
  s === "active" ? "#ecfdf5" : s === "completed" ? "#eff6ff" : "#fffbeb";

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const [chartData, setChartData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/analytics/chart`),
      axios.get(`${API}/analytics/pie`),
      axios.get(`${API}/campaigns`),
    ])
      .then(([chartRes, pieRes, campRes]) => {
        setChartData(chartRes.data);
        setPieData(pieRes.data);
        setCampaigns(campRes.data);
      })
      .catch((err) => {
        console.error(err);
        setChartData(DEMO_CHART);
        setPieData(DEMO_PIE);
        setCampaigns(DEMO_CAMPAIGNS);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalEmails = chartData.reduce((a, d) => a + (d.emails || 0), 0);
  const totalReplies = chartData.reduce((a, d) => a + (d.replies || 0), 0);
  const avgReplyRate = totalEmails
    ? `${((totalReplies / totalEmails) * 100).toFixed(1)}%`
    : "–";

  const summaryCards = [
    { label: "Total Emails (14d)", value: totalEmails, Icon: Mail, color: "#3b82f6", bg: "#eff6ff" },
    { label: "Total Replies (14d)", value: totalReplies, Icon: MessageSquare, color: "#10b981", bg: "#ecfdf5" },
    { label: "Avg Reply Rate", value: avgReplyRate, Icon: TrendingUp, color: "#f59e0b", bg: "#fffbeb" },
    { label: "Campaigns Tracked", value: campaigns.length, Icon: BarChart2, color: "#8b5cf6", bg: "#f5f3ff" },
  ];

  return (
    <div className="space-y-8" data-testid="analytics-page">
      <div>
        <h1 className="font-outfit text-3xl font-semibold text-slate-900">Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">Track your campaign performance over time.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const IconComp = card.Icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
              data-testid={`analytics-stat-${card.label.replace(/ /g, "-").toLowerCase()}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: card.bg }}>
                  <IconComp style={{ width: 16, height: 16, color: card.color }} />
                </div>
              </div>
              <p className="font-outfit text-2xl font-semibold text-slate-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6" data-testid="line-chart-card">
          <h2 className="font-outfit text-lg font-semibold text-slate-900 mb-1">Emails Sent Per Day</h2>
          <p className="text-slate-500 text-xs mb-6">Last 14 days — hover to inspect</p>
          {loading ? (
            <div className="h-52 bg-slate-50 rounded-2xl animate-pulse" />
          ) : (
            <LineChartCustom data={chartData} />
          )}
          <div className="flex items-center gap-5 mt-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-blue-500 rounded" />
              <span className="text-xs text-slate-500">Emails Sent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 border-t-2 border-dashed border-green-500 rounded" />
              <span className="text-xs text-slate-500">Replies</span>
            </div>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6" data-testid="pie-chart-card">
          <h2 className="font-outfit text-lg font-semibold text-slate-900 mb-1">Reply Breakdown</h2>
          <p className="text-slate-500 text-xs mb-5">Email engagement distribution</p>
          {loading ? (
            <div className="h-36 bg-slate-50 rounded-2xl animate-pulse" />
          ) : (
            <DonutChart data={pieData} />
          )}
        </div>
      </div>

      {/* Bar Chart */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6" data-testid="bar-chart-card">
        <h2 className="font-outfit text-lg font-semibold text-slate-900 mb-1">Emails vs Replies</h2>
        <p className="text-slate-500 text-xs mb-6">Last 7 days</p>
        {loading ? (
          <div className="h-52 bg-slate-50 rounded-2xl animate-pulse" />
        ) : (
          <BarChartCustom data={chartData} />
        )}
        <div className="flex items-center gap-5 mt-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-blue-500/80" />
            <span className="text-xs text-slate-500">Emails</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-green-500/80" />
            <span className="text-xs text-slate-500">Replies</span>
          </div>
        </div>
      </div>

      {/* Campaign Performance Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden" data-testid="campaign-table">
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="font-outfit text-lg font-semibold text-slate-900">Campaign Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {["Campaign", "Emails Sent", "Replies", "Open Rate", "Status"].map((col) => (
                  <th key={col} className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(5).fill(0).map((__, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : campaigns.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-sm">
                    No campaigns yet.
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors" data-testid={`table-row-${c.id}`}>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-900">{c.target_url}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{c.client_name}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">{c.emails_sent.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-slate-700">{c.replies}</td>
                    <td className="px-6 py-4 text-sm text-slate-700">{c.open_rate > 0 ? `${c.open_rate}%` : "–"}</td>
                    <td className="px-6 py-4">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize"
                        style={{ background: statusBg(c.status), color: statusColor(c.status) }}
                      >
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
