import { useState, useEffect } from "react";
import axios from "axios";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { TrendingUp, Mail, MessageSquare, BarChart2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const COLORS = ["#3b82f6", "#60a5fa", "#cbd5e1"];

const CustomLineTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg text-sm">
      <p className="font-medium text-slate-700 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }} className="text-xs">
          {p.dataKey === "emails" ? "Emails Sent" : "Replies"}: {p.value}
        </p>
      ))}
    </div>
  );
};

const statusColor = (s) =>
  s === "active" ? "#10b981" : s === "completed" ? "#3b82f6" : "#f59e0b";
const statusBg = (s) =>
  s === "active" ? "#ecfdf5" : s === "completed" ? "#eff6ff" : "#fffbeb";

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
      .catch(console.error)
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
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: card.bg }}
                >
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
        <div
          className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6"
          data-testid="line-chart-card"
        >
          <h2 className="font-outfit text-lg font-semibold text-slate-900 mb-1">
            Emails Sent Per Day
          </h2>
          <p className="text-slate-500 text-xs mb-6">Last 14 days</p>
          {loading ? (
            <div className="h-64 bg-slate-50 rounded-2xl animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  tickLine={false}
                  axisLine={false}
                  interval={2}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomLineTooltip />} />
                <Line
                  type="monotone"
                  dataKey="emails"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: "#3b82f6" }}
                />
                <Line
                  type="monotone"
                  dataKey="replies"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  strokeDasharray="5 5"
                  activeDot={{ r: 4, fill: "#10b981" }}
                />
              </LineChart>
            </ResponsiveContainer>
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

        {/* Pie Chart */}
        <div
          className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6"
          data-testid="pie-chart-card"
        >
          <h2 className="font-outfit text-lg font-semibold text-slate-900 mb-1">
            Reply Breakdown
          </h2>
          <p className="text-slate-500 text-xs mb-4">Email engagement distribution</p>
          {loading ? (
            <div className="h-64 bg-slate-50 rounded-2xl animate-pulse" />
          ) : (
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="w-full space-y-2 mt-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: COLORS[i] }}
                      />
                      <span className="text-sm text-slate-600">{d.name}</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">{d.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Campaign Performance Table */}
      <div
        className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden"
        data-testid="campaign-table"
      >
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="font-outfit text-lg font-semibold text-slate-900">
            Campaign Performance
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {["Campaign", "Emails Sent", "Replies", "Open Rate", "Status"].map((col) => (
                  <th
                    key={col}
                    className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array(4)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i}>
                      {Array(5)
                        .fill(0)
                        .map((__, j) => (
                          <td key={j} className="px-6 py-4">
                            <div className="h-4 bg-slate-100 rounded animate-pulse" />
                          </td>
                        ))}
                    </tr>
                  ))
              ) : campaigns.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-slate-400 text-sm"
                  >
                    No campaigns yet.
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50/50 transition-colors"
                    data-testid={`table-row-${c.id}`}
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-900">{c.target_url}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{c.client_name}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {c.emails_sent.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">{c.replies}</td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {c.open_rate > 0 ? `${c.open_rate}%` : "–"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize"
                        style={{
                          background: statusBg(c.status),
                          color: statusColor(c.status),
                        }}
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
