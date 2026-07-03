import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";
import {
  BarChart2, PhilippinePeso, ArrowLeftRight, Users, Ticket,
  TrendingUp, Package, Save, CheckCircle2, Info,
} from "lucide-react";
import { useState } from "react";
import {
  useAppStore,
  getMonthlyArchives, saveMonthlyArchive,
  type MonthlyArchive,
} from "../data/store";

const PLAN_COLORS: Record<string, string> = {
  "Load 200":  "#f87171",
  "Load 300":  "#fb923c",
  "Load 450":  "#fbbf24",
  "Load 500":  "#34d399",
  "Load 600":  "#60a5fa",
  "Load 800":  "#a78bfa",
  "Load 1000": "#cc0000",
};
const LOC_COLORS = ["#cc0000", "#fb923c", "#fbbf24", "#34d399", "#60a5fa", "#a78bfa"];

function buildCurrentArchive(
  transactions: ReturnType<typeof useAppStore>["transactions"],
  tickets: ReturnType<typeof useAppStore>["tickets"],
  techRequests: ReturnType<typeof useAppStore>["techRequests"],
  customers: ReturnType<typeof useAppStore>["customers"],
): MonthlyArchive {
  const MONTH = "2026-03";
  const LABEL = "March 2026";
  const monthTx = transactions.filter(t => t.transaction_date.startsWith(MONTH) && (t.status === "completed" || t.status === "pending"));
  const totalRevenue = monthTx.filter(t => t.status === "completed").reduce((s, t) => s + t.amount, 0);

  const planMap: Record<string, { count: number; revenue: number }> = {};
  monthTx.forEach(t => {
    if (!planMap[t.plan_name]) planMap[t.plan_name] = { count: 0, revenue: 0 };
    planMap[t.plan_name].count++;
    if (t.status === "completed") planMap[t.plan_name].revenue += t.amount;
  });

  const planBreakdown = Object.entries(planMap).map(([plan, d]) => ({ plan, ...d })).sort((a, b) => b.count - a.count);
  const topPlan = planBreakdown[0]?.plan || "—";

  const locationMap: Record<string, { revenue: number; transactions: number }> = {};
  monthTx.forEach(t => {
    if (!locationMap[t.location]) locationMap[t.location] = { revenue: 0, transactions: 0 };
    locationMap[t.location].transactions++;
    if (t.status === "completed") locationMap[t.location].revenue += t.amount;
  });
  const locationBreakdown = Object.entries(locationMap).map(([location, d]) => ({ location, ...d }));

  const dayMap: Record<string, number> = {};
  monthTx.filter(t => t.status === "completed").forEach(t => {
    const day = t.transaction_date.split(" ")[0];
    dayMap[day] = (dayMap[day] || 0) + t.amount;
  });
  const dailyRevenue = Object.entries(dayMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([day, revenue]) => ({ day: day.split("-")[2] ? `Mar ${parseInt(day.split("-")[2])}` : day, revenue }));

  const newSubscribers = customers.filter(c => c.created_at.startsWith(MONTH)).length;
  const monthTickets = tickets.filter(t => t.created_at.startsWith(MONTH));
  const completedTickets = monthTickets.filter(t => t.status === "Completed").length;
  const pendingTickets = monthTickets.filter(t => t.status !== "Completed").length;
  const monthTech = techRequests.filter(r => r.created_at.startsWith(MONTH));
  const completedTechRequests = monthTech.filter(r => r.status === "Completed").length;

  return {
    monthKey: MONTH, label: LABEL,
    totalRevenue, totalTransactions: monthTx.length, topPlan,
    newSubscribers, completedTickets, pendingTickets, completedTechRequests,
    planBreakdown, locationBreakdown, dailyRevenue,
  };
}

export function Reports() {
  const { transactions, tickets, techRequests, customers } = useAppStore();
  const [archives] = useState<MonthlyArchive[]>(() => getMonthlyArchives());
  const [savedMsg, setSavedMsg] = useState(false);

  const currentArchive = buildCurrentArchive(transactions, tickets, techRequests, customers);
  const allMonths: MonthlyArchive[] = [currentArchive, ...archives];
  const [selectedKey, setSelectedKey] = useState(currentArchive.monthKey);
  const report = allMonths.find(m => m.monthKey === selectedKey) || currentArchive;
  const isCurrent = report.monthKey === currentArchive.monthKey;

  const handleSave = () => {
    saveMonthlyArchive(currentArchive);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  return (
    <div className="space-y-3">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-gray-800">Monthly Reports & Archives</h1>
          <p className="text-xs text-gray-500 mt-0.5">Historical performance summaries — Descallar Satellite Services</p>
        </div>
        <div className="flex items-center gap-2">
          {savedMsg && (
            <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 text-xs px-3 py-1.5 rounded-lg">
              <CheckCircle2 size={12} /> Archived!
            </div>
          )}
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 bg-[#cc0000] hover:bg-red-700 text-white text-xs px-4 py-2 rounded-md transition-colors"
          >
            <Save size={13} />
            Archive Current Month
          </button>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5">
        <Info size={14} className="text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700 leading-relaxed">
          <strong>Current Month (March 2026)</strong> reflects live data from the system. Past months are archived snapshots. Click <strong>"Archive Current Month"</strong> to save this month's snapshot before it resets.
        </p>
      </div>

      {/* Month Selector */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mr-3">
            <BarChart2 size={16} className="text-[#cc0000]" />
            Select Month:
          </div>
          {allMonths.map((m) => (
            <button
              key={m.monthKey}
              onClick={() => setSelectedKey(m.monthKey)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                selectedKey === m.monthKey
                  ? "bg-[#cc0000] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {m.label}
              {m.monthKey === currentArchive.monthKey && (
                <span className={`ml-1 text-xs ${selectedKey === m.monthKey ? "text-red-200" : "text-green-600"}`}>● Live</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Report Header */}
      <div className="flex items-center gap-3 px-1">
        <h2 className="text-base font-bold text-gray-800">{report.label}</h2>
        {isCurrent && (
          <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-semibold">Live Data</span>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Revenue",      value: `₱${report.totalRevenue.toLocaleString()}`, color: "text-green-600", icon: <PhilippinePeso size={17} className="text-green-500" />, bg: "bg-green-50" },
          { label: "Total Transactions", value: report.totalTransactions,                    color: "text-blue-600",  icon: <ArrowLeftRight size={17} className="text-blue-500" />,  bg: "bg-blue-50" },
          { label: "New Subscribers",    value: report.newSubscribers,                       color: "text-[#cc0000]", icon: <Users size={17} className="text-[#cc0000]" />,           bg: "bg-red-50" },
          { label: "Tickets Resolved",   value: report.completedTickets,                     color: "text-purple-600",icon: <Ticket size={17} className="text-purple-500" />,         bg: "bg-purple-50" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-2">
              <p className="text-xs text-gray-500 font-medium leading-tight">{s.label}</p>
              <div className={`w-9 h-9 ${s.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>{s.icon}</div>
            </div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Daily Revenue — fillOpacity instead of url(#gradient) to avoid recharts SVG key conflicts */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <TrendingUp size={15} className="text-[#cc0000]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700">Daily Revenue — {report.label}</h3>
              <p className="text-xs text-gray-400">Completed transactions per day</p>
            </div>
          </div>
          {report.dailyRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={145}>
              <AreaChart id="rep-daily-revenue" data={report.dailyRevenue}>
                <CartesianGrid key="grid" strokeDasharray="3 3" stroke="#f5f5f5" />
                <XAxis key="xaxis" dataKey="day" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis key="yaxis" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} width={38} tickFormatter={(v) => `₱${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => [`₱${v.toLocaleString()}`, "Revenue"]} contentStyle={{ fontSize: 10, borderRadius: 8, border: "1px solid #e5e7eb" }} />
                <Area type="monotone" dataKey="revenue" stroke="#cc0000" strokeWidth={2} fill="#cc0000" fillOpacity={0.1} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-40 text-gray-400 text-xs">No daily data available</div>
          )}
        </div>

        {/* Plan Breakdown */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Package size={15} className="text-purple-500" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700">Plan Popularity — {report.label}</h3>
              <p className="text-xs text-gray-400">
                Top plan: <span className="font-semibold text-gray-700">{report.topPlan}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <PieChart id="rep-plan-pie" width={130} height={130}>
              <Pie
                data={report.planBreakdown}
                dataKey="count"
                nameKey="plan"
                cx="50%" cy="50%"
                innerRadius={36} outerRadius={58}
                strokeWidth={2} stroke="#fff"
              >
                {report.planBreakdown.map((entry, i) => (
                  <Cell key={`rep-pie-plan-cell-${entry.plan}-${i}`} fill={PLAN_COLORS[entry.plan] || "#999"} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number, name: string) => [`${v} loads`, name]} contentStyle={{ fontSize: 10, borderRadius: 8, border: "1px solid #e5e7eb" }} />
            </PieChart>
            <div className="flex-1 space-y-1.5">
              {report.planBreakdown.map((p) => (
                <div key={p.plan} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: PLAN_COLORS[p.plan] || "#999" }} />
                    <span className="text-xs text-gray-600">{p.plan}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-gray-800">{p.count}</span>
                    <span className="text-xs text-gray-400">₱{p.revenue.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Revenue by Location */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <BarChart2 size={15} className="text-blue-500" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700">Revenue by Location</h3>
              <p className="text-xs text-gray-400">Completed transactions per coverage area</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={145}>
            <BarChart id="rep-location-bar" data={report.locationBreakdown} layout="vertical" margin={{ top: 0, right: 60, left: 0, bottom: 0 }}>
              <XAxis key="xaxis" type="number" hide />
              <YAxis key="yaxis" type="category" dataKey="location" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} width={68} />
              <Tooltip formatter={(v: number) => [`₱${v.toLocaleString()}`, "Revenue"]} contentStyle={{ fontSize: 10, borderRadius: 8, border: "1px solid #e5e7eb" }} />
              <Bar
                dataKey="revenue"
                barSize={14}
                shape={(props: any) => {
                  const { x, y, width, height, index } = props;
                  const w = Math.max(width, 0);
                  const rev = report.locationBreakdown[index]?.revenue ?? 0;
                  return (
                    <g>
                      <rect x={x} y={y} width={w} height={height} fill={LOC_COLORS[index % LOC_COLORS.length]} rx={4} />
                      <text x={x + w + 5} y={y + height / 2} dominantBaseline="middle" fontSize={9} fill="#374151" fontWeight={600}>
                        {rev > 0 ? `₱${(rev / 1000).toFixed(1)}k` : "0"}
                      </text>
                    </g>
                  );
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Service Summary */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <Ticket size={15} className="text-amber-500" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700">Support Summary</h3>
              <p className="text-xs text-gray-400">Tickets and technician requests this month</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { label: "Tickets Completed", value: report.completedTickets, color: "text-green-600", bar: "bg-green-400", max: Math.max(report.completedTickets + report.pendingTickets, 1) },
              { label: "Tickets Pending",   value: report.pendingTickets,   color: "text-amber-600", bar: "bg-amber-400", max: Math.max(report.completedTickets + report.pendingTickets, 1) },
              { label: "Tech Requests Completed", value: report.completedTechRequests, color: "text-blue-600", bar: "bg-blue-400", max: Math.max(report.completedTechRequests + 3, 1) },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-between mb-1">
                  <span className="text-xs text-gray-500">{s.label}</span>
                  <span className={`text-xs font-semibold ${s.color}`}>{s.value}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${s.bar}`}
                    style={{ width: `${(s.value / s.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-400 font-medium mb-2">Month-at-a-glance</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Revenue",  value: `₱${(report.totalRevenue/1000).toFixed(1)}k` },
                { label: "Loads",   value: report.totalTransactions },
                { label: "Top Plan", value: report.topPlan.replace("Load ", "₱") },
              ].map((s) => (
                <div key={s.label} className="bg-gray-50 rounded-lg p-2 text-center border border-gray-100">
                  <p className="text-gray-400" style={{ fontSize: "9px" }}>{s.label}</p>
                  <p className="text-xs font-bold text-gray-700 mt-0.5">{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Historical Trend — fillOpacity instead of url(#gradient) to avoid recharts SVG key conflicts */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <TrendingUp size={15} className="text-green-500" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-700">Revenue Trend — All Archived Months</h3>
            <p className="text-xs text-gray-400">Monthly revenue comparison across archives</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={[...allMonths].reverse()}>
            <CartesianGrid key="grid" strokeDasharray="3 3" stroke="#f5f5f5" />
            <XAxis key="xaxis" dataKey="label" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => v.split(" ")[0]} />
            <YAxis key="yaxis" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} width={42} tickFormatter={(v) => `₱${(v/1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: number) => [`₱${v.toLocaleString()}`, "Revenue"]} contentStyle={{ fontSize: 10, borderRadius: 8, border: "1px solid #e5e7eb" }} />
            <Area type="monotone" dataKey="totalRevenue" stroke="#cc0000" strokeWidth={2.5} fill="#cc0000" fillOpacity={0.1} activeDot={{ r: 4, fill: "#cc0000" }} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}