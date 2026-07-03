import { useState, useRef, useEffect } from "react";
import { useNavigate, NavLink, Outlet } from "react-router";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  ArrowLeftRight,
  Ticket,
  Wrench,
  Bell,
  Search,
  ChevronDown,
  AlignJustify,
  X,
  Satellite,
  Plus,
  UserPlus,
  TicketPlus,
  WrenchIcon,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  Settings,
  LogOut,
  Activity,
  Wifi,
  WifiOff,
  AlertCircle,
  User,
  Tv,
  BarChart2,
  Smartphone,
} from "lucide-react";
import { useAppStore } from "../data/store";

const navGroups = [
  {
    group: "Overview",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", path: "/" },
    ],
  },
  {
    group: "Subscriber Management",
    items: [
      { icon: Users,   label: "Customers",           path: "/customers" },
      { icon: Ticket,  label: "Tickets",             path: "/tickets" },
      { icon: Wrench,  label: "Technician Requests", path: "/technician-requests" },
    ],
  },
  {
    group: "Prepaid & Billing",
    items: [
      { icon: Tv,             label: "Plans",         path: "/plans" },
      { icon: CreditCard,     label: "POS / Prepaid", path: "/pos-prepaid" },
      { icon: ArrowLeftRight, label: "Transactions",  path: "/transactions" },
      { icon: Smartphone,     label: "Load Requests", path: "/load-requests" },
    ],
  },
  {
    group: "Analytics",
    items: [
      { icon: BarChart2, label: "Reports", path: "/reports" },
    ],
  },
];

const notifications = [
  {
    id: 1,
    type: "critical",
    title: "High Churn Risk Detected",
    desc: "Anna Cruz (ACC78412) has 87% churn risk. Immediate action needed.",
    time: "2 min ago",
    read: false,
  },
  {
    id: 2,
    type: "critical",
    title: "New High-Priority Ticket",
    desc: "TCK-1041: Complete signal loss — Brgy. Caloocan, Balayan. Unassigned.",
    time: "8 min ago",
    read: false,
  },
  {
    id: 3,
    type: "warning",
    title: "Technician Request Pending",
    desc: "3 technician requests are awaiting admin approval.",
    time: "25 min ago",
    read: false,
  },
  {
    id: 4,
    type: "warning",
    title: "Service Degraded — Brgy. Pook",
    desc: "9 Cignal subscribers in Brgy. Pook, Balayan reporting no connection.",
    time: "1 hr ago",
    read: true,
  },
  {
    id: 5,
    type: "info",
    title: "New Subscriber Registered",
    desc: "Maria Santos (ACC99312) has been added to CignalCare+.",
    time: "2 hr ago",
    read: true,
  },
  {
    id: 6,
    type: "info",
    title: "Ticket TCK-1028 Resolved",
    desc: "Billing issue for Roberto Tan has been resolved by support.",
    time: "3 hr ago",
    read: true,
  },
];

const searchData = [
  { type: "Customer", label: "Anna Cruz", sub: "ACC78412 · CCA105", path: "/customers" },
  { type: "Customer", label: "Mark Reyes", sub: "ACC56243 · CCA204", path: "/customers" },
  { type: "Customer", label: "Lito Santos", sub: "ACC91256 · CCA301", path: "/customers" },
  { type: "Customer", label: "Roberto Tan", sub: "ACC72145 · CCA410", path: "/customers" },
  { type: "Customer", label: "Carmen Lopez", sub: "ACC88901 · CCA512", path: "/customers" },
  { type: "Ticket", label: "TCK-1034 — Signal Issue", sub: "Open · Brgy. Poblacion", path: "/tickets" },
  { type: "Ticket", label: "TCK-1028 — Billing Problem", sub: "Resolved", path: "/tickets" },
  { type: "Ticket", label: "TCK-1019 — Service Request", sub: "In Progress", path: "/tickets" },
];

const notifIcon: Record<string, { icon: typeof AlertTriangle; color: string }> = {
  critical: { icon: AlertTriangle, color: "text-red-500 bg-red-50" },
  warning: { icon: AlertCircle, color: "text-orange-500 bg-orange-50" },
  info: { icon: Info, color: "text-blue-500 bg-blue-50" },
};

type ServiceStatus = "operational" | "degraded" | "outage";

const statusConfig: Record<ServiceStatus, { label: string; color: string; dot: string; icon: typeof Wifi }> = {
  operational: { label: "All Systems Operational", color: "text-green-600 bg-green-50 border-green-200", dot: "bg-green-500", icon: Wifi },
  degraded: { label: "Degraded — Brgy. Caloocan", color: "text-amber-600 bg-amber-50 border-amber-200", dot: "bg-amber-400", icon: AlertCircle },
  outage: { label: "Outage Detected", color: "text-red-600 bg-red-50 border-red-200", dot: "bg-red-500", icon: WifiOff },
};

function useLiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function useOutsideClick(ref: React.RefObject<HTMLDivElement | null>, cb: () => void) {
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) cb();
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [ref, cb]);
}

export function Layout() {
  const { loadRequests } = useAppStore();
  const newLoadCount = loadRequests.filter((r) => r.status === "Received").length;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifList, setNotifList] = useState(notifications);
  const serviceStatus: ServiceStatus = "degraded";

  const navigate = useNavigate();
  const now = useLiveClock();

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useOutsideClick(notifRef, () => setNotifOpen(false));
  useOutsideClick(profileRef, () => setProfileOpen(false));
  useOutsideClick(quickRef, () => setQuickOpen(false));
  useOutsideClick(searchRef, () => setSearchFocused(false));

  const unreadCount = notifList.filter((n) => !n.read).length;

  const filteredSearch = searchQuery.trim().length > 0
    ? searchData.filter(
        (d) =>
          d.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.sub.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const markAllRead = () => setNotifList((prev) => prev.map((n) => ({ ...n, read: true })));
  const markRead = (id: number) => setNotifList((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));

  const dateStr = now.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  const timeStr = now.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const status = statusConfig[serviceStatus];
  const StatusIcon = status.icon;

  // ── Auth Guard ──────────────────────────────────────────
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("adminLoggedIn");
    if (!isLoggedIn) {
      navigate("/admin/login", { replace: true });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    localStorage.removeItem("adminUsername");
    navigate("/admin/login", { replace: true });
  };

  const adminName = localStorage.getItem("adminUsername") || "Loyd Descallar";
  const adminInitials = adminName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-60 flex flex-col bg-[#0d1117] transition-transform duration-300
          lg:relative lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 bg-[#cc0000] px-4 py-4">
          <Satellite className="text-white" size={22} />
          <div className="flex flex-col leading-tight">
            <span className="text-white text-sm font-bold tracking-wide">CignalCare+</span>
            <span className="text-red-200 text-xs leading-tight">Descallar Satellite Services</span>
          </div>
          <button
            className="ml-auto lg:hidden text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Admin profile */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-white/10">
          <div className="w-9 h-9 rounded-full bg-[#cc0000] flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
            {adminInitials}
          </div>
          <div>
            <p className="text-white text-sm font-semibold">{adminName}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <ShieldCheck size={10} className="text-[#cc0000]" />
              <p className="text-gray-400 text-xs">Super Administrator</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-4">
          {navGroups.map((group) => (
            <div key={group.group}>
              <p className="text-gray-500 uppercase tracking-widest px-3 mb-1.5" style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.1em" }}>
                {group.group}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const badge = item.path === "/load-requests" && newLoadCount > 0 ? newLoadCount : 0;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/"}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors cursor-pointer ${
                          isActive
                            ? "bg-[#cc0000] text-white"
                            : "text-gray-300 hover:bg-white/10 hover:text-white"
                        }`
                      }
                    >
                      <div className="relative flex-shrink-0">
                        <item.icon size={17} />
                        {badge > 0 && (
                          <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-yellow-400 text-gray-900 rounded-full text-[8px] font-black flex items-center justify-center animate-pulse">
                            {badge}
                          </span>
                        )}
                      </div>
                      <span className="flex-1">{item.label}</span>
                      {badge > 0 && (
                        <span className="bg-yellow-400 text-gray-900 text-[9px] font-black px-1.5 py-0.5 rounded-full">
                          {badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-white/10 space-y-2">
          <button
            onClick={() => navigate("/login")}
            className="w-full flex items-center gap-2 bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white text-xs px-3 py-2 rounded-lg transition-colors font-medium"
          >
            <User size={13} />
            Switch to User View
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 hover:text-red-300 text-xs px-3 py-2 rounded-lg transition-colors font-medium"
          >
            <LogOut size={13} />
            Logout
          </button>
          <p className="text-gray-600 text-xs">© 2026 · Balayan, Batangas</p>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex items-center gap-3 bg-white border-b border-gray-200 px-4 py-2.5 flex-shrink-0">
          <button
            className="lg:hidden text-gray-500 hover:text-gray-700 p-1"
            onClick={() => setSidebarOpen(true)}
          >
            <AlignJustify size={20} />
          </button>

          {/* Live Clock + Date */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-md text-xs text-gray-600">
            <Clock size={12} className="text-gray-400" />
            <div className="leading-none">
              <span className="font-medium tabular-nums">{timeStr}</span>
              <span className="text-gray-400 ml-1.5">{dateStr}</span>
            </div>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Profile */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => { setProfileOpen(!profileOpen); }}
              className="flex items-center gap-2 hover:bg-gray-100 rounded-md px-2 py-1.5 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-[#cc0000] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                A
              </div>
              <ChevronDown size={13} className="text-gray-400" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden py-1">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#cc0000] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">A</div>
                    <div>
                      <p className="text-xs font-semibold text-gray-800">Admin John D.</p>
                      <p className="text-xs text-gray-500">admin@descallar.net</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <ShieldCheck size={10} className="text-[#cc0000]" />
                        <span className="text-xs text-[#cc0000] font-medium">Super Administrator</span>
                      </div>
                    </div>
                  </div>
                </div>

                {[
                  { icon: User,     label: "Profile & Account" },
                  { icon: Activity, label: "Activity Log" },
                  { icon: Settings, label: "Settings" },
                ].map((item) => (
                  <button
                    key={item.label}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                  >
                    <item.icon size={14} className="text-gray-500" />
                    <span className="text-xs text-gray-700">{item.label}</span>
                  </button>
                ))}

                <div className="border-t border-gray-100 mt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut size={14} className="text-red-500" />
                    <span className="text-xs text-red-500 font-medium">Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-3 lg:p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}