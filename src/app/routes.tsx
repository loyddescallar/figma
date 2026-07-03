import { createBrowserRouter, Outlet } from "react-router";
import { useEffect } from "react";
import { useNavigate } from "react-router";

// Store
import { AppProvider } from "./data/store";

// Admin layout + pages
import { Layout }              from "./components/Layout";
import { AdminLogin }          from "./pages/AdminLogin";
import { Dashboard }           from "./pages/Dashboard";
import { Customers }           from "./pages/Customers";
import { CustomerProfile }     from "./pages/CustomerProfile";
import { POSPrepaid }          from "./pages/POSPrepaid";
import { Transactions }        from "./pages/Transactions";
import { Tickets }             from "./pages/Tickets";
import { TechnicianRequests }  from "./pages/TechnicianRequests";
import { Plans }               from "./pages/Plans";
import { Reports }             from "./pages/Reports";
import { AdminLoadRequests }   from "./pages/AdminLoadRequests";

// User layout + pages
import { UserLayout }          from "./components/UserLayout";
import { UserLogin }           from "./pages/user/UserLogin";
import { UserRegister }        from "./pages/user/UserRegister";
import { UserDashboard }       from "./pages/user/UserDashboard";
import { UserTickets }         from "./pages/user/UserTickets";
import { TicketDetails }       from "./pages/user/TicketDetails";
import { UserTechRequest }     from "./pages/user/UserTechRequest";
import { UserReportProblem }   from "./pages/user/UserReportProblem";
import { UserRetrieveInfo }    from "./pages/user/UserRetrieveInfo";
import { Troubleshoot }        from "./pages/user/Troubleshoot";
import { TroubleshootModel }   from "./pages/user/TroubleshootModel";
import { LoadRequest }         from "./pages/user/LoadRequest";

// ── Utility: redirect catch-all to home ─────────────────────────────────────
function RedirectHome() {
  const navigate = useNavigate();
  useEffect(() => { navigate("/", { replace: true }); }, [navigate]);
  return null;
}

// ── Root layout — provides AppProvider to ALL routes inside the router tree ──
function RootLayout() {
  return (
    <AppProvider>
      <Outlet />
    </AppProvider>
  );
}

// ── Router ────────────────────────────────────────────────────────────────────
export const router = createBrowserRouter([
  {
    // Root layout wraps EVERYTHING with AppProvider
    Component: RootLayout,
    children: [

      // ── ADMIN AUTH (standalone, no sidebar) ────────────────
      { path: "/admin/login", Component: AdminLogin },

      // ── ADMIN PORTAL ────────────────────────────────────────
      {
        path: "/",
        Component: Layout,
        children: [
          { index: true,                  Component: Dashboard          },
          { path: "customers",            Component: Customers          },
          { path: "customers/:id",        Component: CustomerProfile    },
          { path: "pos-prepaid",          Component: POSPrepaid         },
          { path: "transactions",         Component: Transactions       },
          { path: "tickets",              Component: Tickets            },
          { path: "technician-requests",  Component: TechnicianRequests },
          { path: "plans",                Component: Plans              },
          { path: "reports",              Component: Reports            },
          { path: "load-requests",        Component: AdminLoadRequests  },
          { path: "*",                    Component: RedirectHome       },
        ],
      },

      // ── USER AUTH (standalone, no navbar) ──────────────────
      { path: "/login",    Component: UserLogin    },
      { path: "/register", Component: UserRegister },

      // ── USER PORTAL ─────────────────────────────────────────
      {
        path: "/user",
        Component: UserLayout,
        children: [
          { index: true,                 Component: UserDashboard     },
          { path: "report-problem",      Component: UserReportProblem },
          { path: "tickets",             Component: UserTickets       },
          { path: "tickets/:id",         Component: TicketDetails     },
          { path: "technician-request",  Component: UserTechRequest   },
          { path: "retrieve-info",       Component: UserRetrieveInfo  },
          { path: "load-request",        Component: LoadRequest       },
        ],
      },

      // ── TROUBLESHOOT (uses UserLayout for navbar) ───────────
      {
        path: "/troubleshoot",
        Component: UserLayout,
        children: [
          { index: true,      Component: Troubleshoot      },
          { path: ":modelId", Component: TroubleshootModel },
        ],
      },

    ],
  },
]);
