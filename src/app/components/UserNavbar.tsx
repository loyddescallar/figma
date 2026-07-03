// Faithful port of Cignal_Frontend/src/components/Navbar.jsx
import { useLocation, useNavigate } from "react-router";
import { useEffect, useState, useRef } from "react";
import {
  Flag, Ticket, Wrench, LogOut,
  Menu, X, Satellite, Stethoscope, FileSearch, Smartphone,
  Bell, CheckCircle2, AlertCircle, Info,
} from "lucide-react";
import { useAppStore } from "../data/store";

interface NavItemProps {
  label: string;
  icon: React.ElementType;
  onClick: () => void;
  active: boolean;
}

function NavItem({ label, icon: Icon, onClick, active, badge }: NavItemProps & { badge?: number }) {
  return (
    <span
      onClick={onClick}
      className="relative group flex items-center gap-2 text-white font-semibold text-[14px] cursor-pointer transition-all duration-150 hover:scale-110 whitespace-nowrap"
    >
      <div className="relative">
        <Icon className="h-5 w-5" />
        {badge != null && badge > 0 && (
          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-yellow-400 text-gray-900 rounded-full text-[9px] font-black flex items-center justify-center animate-pulse">
            {badge}
          </span>
        )}
      </div>
      {label}
      {active && (
        <div className="absolute left-0 -bottom-1 w-full h-[3px] bg-white rounded-full" />
      )}
    </span>
  );
}

function MobileItem({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <span
      onClick={onClick}
      className="text-white font-semibold text-[14px] cursor-pointer whitespace-nowrap"
    >
      {label}
    </span>
  );
}

export function UserNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { notifications, markNotificationsRead } = useAppStore();

  const [hidden,       setHidden]       = useState(false);
  const [lastY,        setLastY]        = useState(0);
  const [menuOpen,     setMenuOpen]     = useState(false);
  const [notifOpen,    setNotifOpen]    = useState(false);

  const notifRef      = useRef<HTMLDivElement>(null);
  const accountNumber = localStorage.getItem("userAccountNumber") || "88773322";
  const accountName   = localStorage.getItem("userAccountName")   || "Subscriber";
  const myNotifs      = notifications.filter((n) => n.account_number === accountNumber);
  const unreadCount   = myNotifs.filter((n) => !n.read).length;

  // Close notification panel on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Auto-hide on scroll down
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY > lastY && currentY > 80) setHidden(true);
      else setHidden(false);
      setLastY(currentY);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastY]);

  const isActive = (path: string) => location.pathname.startsWith(path);

  const logout = () => navigate("/");

  const go = (path: string) => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <>
      <header
        className={`w-full fixed top-0 left-0 z-50 bg-[#cc0000] text-white shadow-md transition-all duration-500 ease-in-out ${
          hidden ? "-translate-y-24 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-20">

          {/* Logo */}
          <button
            onClick={() => go("/user")}
            className="flex items-center gap-3 transition-all duration-300 hover:scale-105"
          >
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow">
              <Satellite size={22} className="text-[#cc0000]" />
            </div>
            <div className="leading-tight text-left">
              <p className="text-white font-extrabold text-base tracking-wide leading-none">CignalCare+</p>
              <p className="text-red-200 text-xs leading-tight">Descallar Satellite Services</p>
            </div>
          </button>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-8">
            <div className="flex items-center gap-2 text-[15px] font-semibold border-r-4 border-white/80 pr-6 whitespace-nowrap">
              <span>Welcome,</span>
              <span className="font-bold">{accountName}</span>
              <span>😊</span>
            </div>

            <div className="flex items-center gap-6">
              <NavItem label="Troubleshoot"                    icon={Stethoscope} onClick={() => go("/troubleshoot")}              active={isActive("/troubleshoot")} />
              <NavItem label="Report a Problem"               icon={Flag}        onClick={() => go("/user/report-problem")}       active={isActive("/user/report-problem")} />
              <NavItem label="Request Technician"             icon={Wrench}      onClick={() => go("/user/technician-request")}   active={isActive("/user/technician-request")} />
              <NavItem label="My Tickets"                     icon={Ticket}      onClick={() => go("/user/tickets")}              active={isActive("/user/tickets")} />
              <NavItem label="Remote Load"                    icon={Smartphone}  onClick={() => go("/user/load-request")}         active={isActive("/user/load-request")} badge={unreadCount} />
              <NavItem label="My Account"                     icon={FileSearch}  onClick={() => go("/user/retrieve-info")}        active={isActive("/user/retrieve-info")} />
            </div>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) markNotificationsRead(accountNumber); }}
                className="relative text-white hover:scale-110 transition"
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 text-gray-900 rounded-full text-[9px] font-black flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <p className="font-bold text-gray-800 text-sm">Notifications</p>
                    <button onClick={() => setNotifOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {myNotifs.length === 0 ? (
                      <p className="text-center text-gray-400 text-xs py-6">No notifications yet.</p>
                    ) : myNotifs.map((n) => {
                      const Icon = n.type === "success" ? CheckCircle2 : n.type === "error" ? AlertCircle : Info;
                      const color = n.type === "success" ? "text-green-500" : n.type === "error" ? "text-red-500" : "text-blue-500";
                      return (
                        <div key={n.id} className={`flex gap-3 px-4 py-3 border-b border-gray-50 ${!n.read ? "bg-red-50" : ""}`}>
                          <Icon size={15} className={`${color} flex-shrink-0 mt-0.5`} />
                          <div>
                            <p className="text-xs text-gray-800 leading-snug">{n.message}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">{n.created_at}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <span
              onClick={logout}
              className="relative group flex items-center gap-2 text-white font-semibold text-[14px] cursor-pointer transition-all duration-150 hover:scale-110 whitespace-nowrap"
            >
              <LogOut className="h-5 w-5" />
              Switch to Admin
            </span>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden text-white"
          >
            {menuOpen ? <X className="h-8 w-8" /> : <Menu className="h-8 w-8" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div className="lg:hidden bg-[#cc0000] px-6 py-6 space-y-4 shadow-md">
            <div className="flex items-center gap-2 text-[15px] font-semibold">
              <span>Welcome,</span>
              <span className="font-bold">{accountName}</span>
              <span>😊</span>
            </div>
            <div className="flex flex-col gap-4">
              <MobileItem label="Troubleshoot"           onClick={() => go("/troubleshoot")} />
              <MobileItem label="Report a Problem"       onClick={() => go("/user/report-problem")} />
              <MobileItem label="Request Technician"     onClick={() => go("/user/technician-request")} />
              <MobileItem label="My Tickets"             onClick={() => go("/user/tickets")} />
              <MobileItem label={`Remote Load${unreadCount > 0 ? ` (${unreadCount})` : ""}`} onClick={() => go("/user/load-request")} />
              <MobileItem label="My Account"             onClick={() => go("/user/retrieve-info")} />
            </div>
            <MobileItem label="Switch to Admin" onClick={logout} />
          </div>
        )}
      </header>
      {/* Spacer so content doesn't hide behind fixed navbar */}
      <div className="h-20" />
    </>
  );
}