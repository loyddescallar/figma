import { useNavigate } from "react-router";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, BarChart, Bar,
} from "recharts";
import {
  Users, Ticket, Wrench, TrendingUp, MapPin, ChevronRight,
  ArrowUpRight, ArrowDownRight, PhilippinePeso, Package,
  AlertCircle, CheckCircle2, AlertTriangle, Lightbulb,
} from "lucide-react";
import { useAppStore, getCustomerActivityStatus, PROTO_DATE } from "../data/store";

const PLAN_COLORS: Record<string, string> = {
  "Load 200": "#f87171", "Load 300": "#fb923c", "Load 450": "#fbbf24",
  "Load 500": "#34d399", "Load 600": "#60a5fa", "Load 800": "#a78bfa", "Load 1000": "#cc0000",
};
const LOC_COLORS = ["#cc0000", "#fb923c", "#fbbf24", "#34d399", "#60a5fa", "#a78bfa"];
const LOCATIONS = ["Balayan", "Calaca", "Lian", "Calatagan", "Nasugbu", "Lemery"];

const historicalRevenue = [
  { month: "Oct", revenue: 7825 },
  { month: "Nov", revenue: 12450 },
  { month: "Dec", revenue: 9200 },
  { month: "Jan", revenue: 14600 },
  { month: "Feb", revenue: 11300 },
];

export function Dashboard() {
  const navigate = useNavigate();
  const { tickets, techRequests, customers, transactions, planPopularity, loadRequests } = useAppStore();

  const totalSubscribers = customers.length;
  const activeAccounts   = customers.filter(c => getCustomerActivityStatus(c.lastLoadDate) === "Active").length;
  const atRiskAccounts   = customers.filter(c => getCustomerActivityStatus(c.lastLoadDate) === "At Risk").length;

  const CURRENT_MONTH = "2026-03";
  const monthTx = transactions.filter(t => t.transaction_date.startsWith(CURRENT_MONTH) && t.status === "completed");
  const revenueThisMonth = monthTx.reduce((s, t) => s + t.amount, 0);

  // ── POS vs Remote breakdown ──────────────────────────────────────────────
  const todayTx       = monthTx.filter(t => t.transaction_date.startsWith(PROTO_DATE));
  const posTodayCount = todayTx.filter(t => t.processed_by !== "Remote Load (Admin Approved)").length;
  const remoteTodayCount = todayTx.filter(t => t.processed_by === "Remote Load (Admin Approved)").length;
  const posRevenue    = monthTx.filter(t => t.processed_by !== "Remote Load (Admin Approved)").reduce((s, t) => s + t.amount, 0);
  const remoteRevenue = monthTx.filter(t => t.processed_by === "Remote Load (Admin Approved)").reduce((s, t) => s + t.amount, 0);
  const pendingRemote = loadRequests.filter(r => r.status !== "Completed" && r.status !== "Rejected").length;

  const pendingTickets  = tickets.filter(t => t.status === "Received" || t.status === "Under Review").length;
  const pendingTech     = techRequests.filter(r => r.status === "Received" || r.status === "Under Review").length;
  const pendingRequests = pendingTickets + pendingTech;

  const revenueTrend = [...historicalRevenue, { month: "Mar", revenue: revenueThisMonth }];

  const planPopData = Object.entries(planPopularity)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => ({ plan: `Load ${id}`, count }));

  const subsPerLocation = LOCATIONS.map((loc, i) => ({
    location: loc,
    count: customers.filter(c => c.location === loc).length,
    color: LOC_COLORS[i],
  }));

  const ticketStatusData = [
    { name: "Received",     count: tickets.filter(t => t.status === "Received").length,     color: "#f87171" },
    { name: "Under Review", count: tickets.filter(t => t.status === "Under Review").length,  color: "#fbbf24" },
    { name: "Attending",    count: tickets.filter(t => t.status === "Attending").length,     color: "#60a5fa" },
    { name: "Completed",    count: tickets.filter(t => t.status === "Completed").length,     color: "#34d399" },
  ];

  const atRiskList = customers
    .filter(c => getCustomerActivityStatus(c.lastLoadDate) === "At Risk")
    .slice(0, 5);

  const insights: { text: string; type: "warning" | "info" | "success" }[] = [];
  if (atRiskAccounts > 0)
    insights.push({ text: `${atRiskAccounts} account${atRiskAccounts > 1 ? "s are" : " is"} at risk — consider sending a reload reminder.`, type: "warning" });
  const topPlanEntry = Object.entries(planPopularity).sort((a, b) => b[1] - a[1])[0];
  if (topPlanEntry)
    insights.push({ text: `Load ${topPlanEntry[0]} is the most popular plan this month (${topPlanEntry[1]} loads). Promote it to at-risk subscribers.`, type: "info" });
  if (pendingTickets > 3)
    insights.push({ text: `${pendingTickets} tickets are still unattended. Prioritize "Received" tickets to improve response time.`, type: "warning" });
  if (revenueThisMonth > 11000)
    insights.push({ text: `Revenue is trending above average this month (₱${revenueThisMonth.toLocaleString()}). March is a strong performing month.`, type: "success" });

  return (
    <div className="space-y-3">

      {/* ── 1. KPI STRIP ───────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          iconBg="bg-blue-100"
          icon={<Users size={17} className="text-blue-500" />}
          label="Total Subscribers"
          value={totalSubscribers.toString()}
          sub={`Across all ${LOCATIONS.length} coverage areas`}
          trend={<span className="flex items-center gap-0.5 text-green-600"><ArrowUpRight size={12} /> {customers.filter(c => c.created_at.startsWith(CURRENT_MONTH)).length} new this month</span>}
        />
        <KpiCard
          iconBg="bg-green-100"
          icon={<PhilippinePeso size={17} className="text-green-600" />}
          label="Revenue This Month"
          value={`₱${revenueThisMonth.toLocaleString()}`}
          sub={`March 2026 · POS ₱${posRevenue.toLocaleString()} · Remote ₱${remoteRevenue.toLocaleString()}`}
          trend={<span className="flex items-center gap-0.5 text-green-600"><ArrowUpRight size={12} /> +{Math.round(((revenueThisMonth - 11300) / 11300) * 100)}% vs Feb</span>}
        />
        <KpiCard
          iconBg="bg-red-100"
          icon={<CheckCircle2 size={17} className="text-[#cc0000]" />}
          label="Active Accounts"
          value={activeAccounts.toString()}
          sub={`${atRiskAccounts} at risk · ${customers.length - activeAccounts - atRiskAccounts} inactive`}
          trend={
            atRiskAccounts > 0
              ? <span className="flex items-center gap-0.5 text-amber-500"><AlertTriangle size={12} /> {atRiskAccounts} need attention</span>
              : <span className="flex items-center gap-0.5 text-green-600"><ArrowUpRight size={12} /> All accounts healthy</span>
          }
        />
        <KpiCard
          iconBg="bg-amber-100"
          icon={<Wrench size={17} className="text-amber-500" />}
          label="Pending Requests"
          value={pendingRequests.toString()}
          sub={`${pendingTickets} tickets · ${pendingTech} tech requests`}
          trend={
            pendingRequests > 5
              ? <span className="flex items-center gap-0.5 text-red-500"><ArrowUpRight size={12} /> Needs attention</span>
              : <span className="flex items-center gap-0.5 text-green-600"><ArrowDownRight size={12} /> Under control</span>
          }
        />
      </div>

      {/* ── 1b. LOAD SOURCE BREAKDOWN STRIP ──────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <TrendingUp size={15} className="text-blue-500" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Today's Loads</p>
            <p className="text-lg font-bold text-gray-800">{posTodayCount + remoteTodayCount}</p>
            <p className="text-[10px] text-gray-400">POS: {posTodayCount} · Remote: {remoteTodayCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-[#cc0000]/10 rounded-lg flex items-center justify-center flex-shrink-0">
            <Package size={15} className="text-[#cc0000]" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">POS Revenue</p>
            <p className="text-lg font-bold text-gray-800">₱{posRevenue.toLocaleString()}</p>
            <p className="text-[10px] text-gray-400">Walk-in · March 2026</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Package size={15} className="text-purple-500" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Remote Revenue</p>
            <p className="text-lg font-bold text-gray-800">₱{remoteRevenue.toLocaleString()}</p>
            <p className="text-[10px] text-gray-400">GCash / Maya · March 2026</p>
          </div>
        </div>
        <div
          onClick={() => navigate("/load-requests")}
          className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3 cursor-pointer hover:border-[#cc0000]/30 transition"
        >
          <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={15} className="text-amber-500" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Pending Remote</p>
            <p className="text-lg font-bold text-gray-800">{pendingRemote}</p>
            <p className="text-[10px] text-[#cc0000] font-semibold">View requests →</p>
          </div>
        </div>
      </div>

      {/* ── 2. REVENUE TREND ─────────────────────────────────────── */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-700">Monthly Revenue Trend</h2>
            <p className="text-xs text-gray-400 mt-0.5">Oct 2025 – Mar 2026 · Prepaid load transactions</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">6-Month Total</p>
            <p className="text-base font-bold text-gray-800">₱{revenueTrend.reduce((s, m) => s + m.revenue, 0).toLocaleString()}</p>
            <div className="flex items-center justify-end gap-1 text-xs text-green-600 mt-0.5">
              <TrendingUp size={11} /><span>↑ Revenue growing</span>
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={148}>
          <AreaChart id="dash-revenue-trend" data={revenueTrend}>
            <CartesianGrid key="grid" strokeDasharray="3 3" stroke="#f5f5f5" />
            <XAxis key="xaxis" dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis key="yaxis" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={42} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: number) => [`₱${v.toLocaleString()}`, "Revenue"]} contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e5e7eb" }} />
            {/* Use fill + fillOpacity directly — avoids url(#gradient) which triggers recharts internal defs key conflicts */}
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#cc0000"
              strokeWidth={2.5}
              fill="#cc0000"
              fillOpacity={0.1}
              activeDot={{ r: 4, fill: "#cc0000", stroke: "#fff", strokeWidth: 2 }}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* ── 3. PLAN POPULARITY + TICKET STATUS ───────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Plan Popularity */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Package size={15} className="text-purple-500" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-700">Plan Popularity — March 2026</h2>
              <p className="text-xs text-gray-400">Based on actual load transactions this month</p>
            </div>
          </div>
          {planPopData.length > 0 ? (
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <PieChart id="dash-plan-pie" width={130} height={130}>
                  <Pie data={planPopData} dataKey="count" nameKey="plan" cx="50%" cy="50%" innerRadius={38} outerRadius={60} strokeWidth={2} stroke="#fff">
                    {planPopData.map((entry) => (
                      <Cell key={`pie-plan-${entry.plan}`} fill={PLAN_COLORS[entry.plan] || "#999"} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number, name: string) => [`${v} loads`, name]} contentStyle={{ fontSize: 10, borderRadius: 8, border: "1px solid #e5e7eb" }} />
                </PieChart>
              </div>
              <div className="flex-1 space-y-1.5">
                {[...planPopData].sort((a, b) => b.count - a.count).map((p) => (
                  <div key={p.plan} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: PLAN_COLORS[p.plan] || "#999" }} />
                      <span className="text-xs text-gray-600">{p.plan}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(p.count / Math.max(...planPopData.map(x => x.count))) * 100}%`, backgroundColor: PLAN_COLORS[p.plan] || "#999" }} />
                      </div>
                      <span className="text-xs font-semibold text-gray-700">{p.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-400 text-center py-8">No transactions this month yet.</p>
          )}
        </div>

        {/* Ticket Status Distribution */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <Ticket size={15} className="text-orange-500" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-700">Ticket Status Distribution</h2>
              <p className="text-xs text-gray-400">{tickets.length} total tickets</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <BarChart id="dash-ticket-status" data={ticketStatusData} layout="vertical" margin={{ top: 0, right: 48, left: 0, bottom: 0 }}>
              <XAxis key="xaxis" type="number" hide />
              <YAxis key="yaxis" type="category" dataKey="name" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} width={90} />
              <Tooltip formatter={(v: number) => [`${v} tickets`]} contentStyle={{ fontSize: 10, borderRadius: 8, border: "1px solid #e5e7eb" }} />
              <Bar
                dataKey="count"
                barSize={16}
                shape={(props: any) => {
                  const { x, y, width, height, index } = props;
                  const w = Math.max(width, 0);
                  return (
                    <g>
                      <rect x={x} y={y} width={w} height={height} fill={ticketStatusData[index]?.color || "#cc0000"} rx={4} />
                      <text x={x + w + 6} y={y + height / 2} dominantBaseline="middle" fontSize={10} fill="#374151" fontWeight={600}>
                        {ticketStatusData[index]?.count}
                      </text>
                    </g>
                  );
                }}
              />
            </BarChart>
          </ResponsiveContainer>
          <button
            onClick={() => navigate("/tickets")}
            className="w-full mt-2 text-xs text-[#cc0000] hover:underline flex items-center justify-center gap-0.5"
          >
            Manage All Tickets <ChevronRight size={12} />
          </button>
        </div>
      </div>

      {/* ── 4. SUBSCRIBERS PER LOCATION + AT-RISK ALERT ──────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Subscribers per Location */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <MapPin size={15} className="text-blue-500" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-700">Subscribers per Location</h2>
              <p className="text-xs text-gray-400">{totalSubscribers} total across {LOCATIONS.length} areas</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={148}>
            <BarChart id="dash-subs-location" data={subsPerLocation} layout="vertical" margin={{ top: 0, right: 48, left: 0, bottom: 0 }}>
              <XAxis key="xaxis" type="number" hide />
              <YAxis key="yaxis" type="category" dataKey="location" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} width={70} />
              <Tooltip formatter={(v: number) => [`${v} subscribers`]} contentStyle={{ fontSize: 10, borderRadius: 8, border: "1px solid #e5e7eb" }} />
              <Bar
                dataKey="count"
                barSize={14}
                shape={(props: any) => {
                  const { x, y, width, height, index } = props;
                  const w = Math.max(width, 0);
                  return (
                    <g>
                      <rect x={x} y={y} width={w} height={height} fill={subsPerLocation[index]?.color || "#cc0000"} rx={4} />
                      <text x={x + w + 6} y={y + height / 2} dominantBaseline="middle" fontSize={10} fill="#374151" fontWeight={600}>
                        {subsPerLocation[index]?.count}
                      </text>
                    </g>
                  );
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* At-Risk Alert Panel */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <AlertTriangle size={15} className="text-amber-500" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-700">At-Risk Subscribers</h2>
              <p className="text-xs text-gray-400">{atRiskAccounts} accounts may lapse — 31–60 days without reload</p>
            </div>
          </div>
          {atRiskList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-gray-400">
              <CheckCircle2 size={24} className="text-green-400 mb-2" />
              <p className="text-xs">All accounts are active or already handled.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {atRiskList.map((c) => (
                <div key={c.id} className="flex items-center justify-between bg-amber-50 border border-amber-100 rounded-lg px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 bg-amber-200 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-amber-700 font-bold text-xs">{c.accountName.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-800">{c.accountName}</p>
                      <p className="text-gray-400" style={{ fontSize: "10px" }}>{c.location} · Last load: {c.lastLoadDate || "—"}</p>
                    </div>
                  </div>
                  <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0">At Risk</span>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => navigate("/customers")}
            className="w-full mt-2 text-xs text-[#cc0000] hover:underline flex items-center justify-center gap-0.5"
          >
            View All Customers <ChevronRight size={12} />
          </button>
        </div>
      </div>

      {/* ── 5. PRESCRIPTIVE INSIGHTS ─────────────────────────────── */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
            <Lightbulb size={15} className="text-yellow-500" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-700">Smart Recommendations</h2>
            <p className="text-xs text-gray-400">Prescriptive insights based on current data patterns</p>
          </div>
        </div>
        <div className="space-y-2">
          {insights.map((ins, i) => (
            <div key={`insight-${i}`} className={`flex items-start gap-2.5 rounded-xl px-4 py-3 border ${
              ins.type === "warning" ? "bg-amber-50 border-amber-100" :
              ins.type === "success" ? "bg-green-50 border-green-100" :
              "bg-blue-50 border-blue-100"
            }`}>
              {ins.type === "warning" ? <AlertTriangle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" /> :
               ins.type === "success" ? <CheckCircle2 size={13} className="text-green-500 flex-shrink-0 mt-0.5" /> :
               <AlertCircle size={13} className="text-blue-500 flex-shrink-0 mt-0.5" />}
              <p className={`text-xs leading-relaxed ${
                ins.type === "warning" ? "text-amber-800" :
                ins.type === "success" ? "text-green-800" :
                "text-blue-800"
              }`}>{ins.text}</p>
            </div>
          ))}
          {insights.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-4">No actionable insights at this time. Everything looks good! ✅</p>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon, iconBg, label, value, sub, trend }: {
  icon: React.ReactNode; iconBg: string; label: string;
  value: string; sub: string; trend: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between mb-2">
        <p className="text-xs text-gray-500 font-medium leading-tight pr-2">{label}</p>
        <div className={`w-9 h-9 ${iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}>{icon}</div>
      </div>
      <p className="text-2xl font-bold text-gray-800 leading-tight">{value}</p>
      <p className="text-xs text-gray-400 mt-0.5 leading-snug">{sub}</p>
      <div className="mt-2 text-xs">{trend}</div>
    </div>
  );
}