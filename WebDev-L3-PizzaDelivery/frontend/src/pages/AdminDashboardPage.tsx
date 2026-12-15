
import { useState } from "react";

import {
  Pizza,
  LayoutDashboard,
  Package,
  ShoppingBag,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import { AdminOverview } from "../components/admin/AdminOverview";
import { AdminInventory } from "../components/admin/AdminInventory";
import { AdminOrders } from "../components/admin/AdminOrders";

import type { AdminTab } from "../types/admin.types";

import "./admin-dashboard.css";

const navigation = [
  {
    id: "overview" as const,
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "inventory" as const,
    label: "Inventory",
    icon: Package,
  },
  {
    id: "orders" as const,
    label: "Orders",
    icon: ShoppingBag,
  },
];

export function AdminDashboardPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] =
    useState<AdminTab>("overview");

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  if (!token) {
    return (
      <main className="route-loading">
        <p>Authentication required.</p>
      </main>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Pizza size={32} aria-hidden="true" />

          <div>
            <h2>PizzaCraft</h2>
            <span>Admin Portal</span>
          </div>
        </div>

        <nav
          className="admin-navigation"
          aria-label="Admin navigation"
        >
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={
                activeTab === id ? "page" : undefined
              }
              className={`admin-nav-button ${
                activeTab === id ? "active" : ""
              }`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={21} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>

        <button
          className="admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={20} aria-hidden="true" />
          Sign Out
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">
              MANAGEMENT PORTAL
            </span>

            <h1>Admin Dashboard</h1>

            <p>Manage your PizzaCraft restaurant.</p>
          </div>

          <div className="admin-profile">
            <ShieldCheck size={24} aria-hidden="true" />

            <div>
              <strong>Administrator</strong>
              <span>Authorized Access</span>
            </div>
          </div>
        </header>

        <div className="admin-content" key={token}>
          {activeTab === "overview" && (
            <AdminOverview token={token} />
          )}

          {activeTab === "inventory" && (
            <AdminInventory token={token} />
          )}

          {activeTab === "orders" && (
            <AdminOrders token={token} />
          )}
        </div>
      </main>
    </div>
  );
}
