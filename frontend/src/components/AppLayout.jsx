import {
  Banknote,
  BarChart3,
  ClipboardList,
  Coffee,
  LayoutGrid,
  LogOut,
  Menu as MenuIcon,
  Package,
  Users,
  Utensils
} from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Doanh thu", icon: BarChart3, roles: ["ADMIN"] },
  { to: "/tables", label: "Bàn", icon: LayoutGrid, roles: ["ADMIN", "STAFF"] },
  { to: "/menu", label: "Món", icon: Coffee, roles: ["ADMIN"] },
  { to: "/inventory", label: "Kho", icon: Package, roles: ["ADMIN"] },
  { to: "/orders", label: "Order", icon: ClipboardList, roles: ["ADMIN", "STAFF"] },
  { to: "/payments", label: "Thanh toán", icon: Banknote, roles: ["ADMIN", "STAFF"] },
  { to: "/employees", label: "Nhân viên", icon: Users, roles: ["ADMIN"] }
];

export function AppLayout({ currentUser, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const visibleNavItems = navItems.filter((item) => item.roles.includes(currentUser.role));

  return (
    <div className="app-shell">
      <aside className={menuOpen ? "sidebar sidebar-open" : "sidebar"}>
        <div className="brand">
          <Utensils size={24} />
          <span>Cafe Manager</span>
        </div>
        <nav className="nav-list">
          {visibleNavItems.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={() => setMenuOpen(false)}>
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main-panel">
        <header className="topbar">
          <button className="icon-button mobile-only" type="button" onClick={() => setMenuOpen(true)}>
            <MenuIcon size={20} />
          </button>
          <div />
          <div className="topbar-account">
            <span>
              {currentUser.fullName} · {currentUser.role === "ADMIN" ? "Admin" : "Nhân viên"}
            </span>
            <button className="icon-button" type="button" aria-label="Đăng xuất" onClick={onLogout}>
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
