
import { useEffect, useState } from "react";

import {
  ShoppingBag,
  Wallet,
  Truck,
  AlertTriangle,
  Package,
  CheckCircle,
} from "lucide-react";

import api from "../../api/axios";

import type {
  AdminOverviewData,
  AdminOverviewResponse,
} from "../../types/admin.types";

import { formatPrice } from "../../utils/formatPrice";
import { getOrderStatusLabel } from "../../utils/orderStatus";

interface Props {
  token: string;
}

export function AdminOverview({ token }: Props) {
  const [data, setData] =
    useState<AdminOverviewData | null>(null);

  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    api.get<AdminOverviewResponse>("/admin/overview", {
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!controller.signal.aborted) {
          setData(response.data.data);
          setError("");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Unable to load dashboard statistics.");
        }
      });

    return () => controller.abort();
  }, [token, refresh]);

  if (error) {
    return (
      <div className="admin-panel">
        <p role="alert" className="admin-error">{error}</p>
        <button
          className="admin-btn"
          onClick={() => setRefresh((value) => value + 1)}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) {
    return <p role="status">Loading dashboard...</p>;
  }

  const stats = [
    {
      label: "Total Orders",
      value: data.totalOrders,
      icon: ShoppingBag,
      color: "red",
    },
    {
      label: "Paid Revenue (Test)",
      value: formatPrice(data.paidRevenue),
      icon: Wallet,
      color: "green",
    },
    {
      label: "Active Orders",
      value: data.activeOrders,
      icon: Truck,
      color: "blue",
    },
    {
      label: "Low Stock Items",
      value: data.lowStockItems,
      icon: AlertTriangle,
      color: "orange",
    },
    {
      label: "Inventory Items",
      value: data.inventoryItems,
      icon: Package,
      color: "purple",
    },
    {
      label: "Delivered Orders",
      value: data.deliveredOrders,
      icon: CheckCircle,
      color: "green",
    },
  ];

  return (
    <div className="admin-section">
      <div className="admin-section-heading">
        <div>
          <h2>Business Overview</h2>
          <p>Monitor your restaurant operations.</p>
        </div>

        <button
          className="admin-btn admin-btn-outline"
          onClick={() => setRefresh((value) => value + 1)}
        >
          Refresh
        </button>
      </div>

      <div className="admin-stats-grid">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <article className="admin-stat-card" key={label}>
            <div className={`admin-stat-icon ${color}`}>
              <Icon size={23} aria-hidden="true" />
            </div>

            <p>{label}</p>
            <h3>{value}</h3>
          </article>
        ))}
      </div>

      <section className="admin-panel">
        <h2>Recent Orders</h2>

        {data.recentOrders.length === 0 ? (
          <p className="admin-muted">No orders yet.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      #{order._id.slice(-8).toUpperCase()}
                    </td>
                    <td>{order.deliveryDetails.fullName}</td>
                    <td>{formatPrice(order.total)}</td>
                    <td>
                      <span
                        className={`admin-status ${order.status}`}
                      >
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
