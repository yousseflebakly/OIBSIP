
import { useEffect, useState } from "react";
import { isAxiosError } from "axios";

import { adminApi } from "../../api/admin.api";

import type {
  AdminOrder,
  AdminOrderNextStatus,
  Pagination,
} from "../../types/admin.types";

import type { OrderStatus } from "../../types/order.types";

import { formatPrice } from "../../utils/formatPrice";
import { getOrderStatusLabel } from "../../utils/orderStatus";

interface Props {
  token: string;
}

const NEXT_STATUS: Partial<
  Record<OrderStatus, AdminOrderNextStatus>
> = {
  received: "in_kitchen",
  in_kitchen: "sent_to_delivery",
  sent_to_delivery: "delivered",
};

const STATUSES: OrderStatus[] = [
  "pending",
  "received",
  "in_kitchen",
  "sent_to_delivery",
  "delivered",
  "cancelled",
];

export function AdminOrders({ token }: Props) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const [pagination, setPagination] =
    useState<Pagination | null>(null);

  const [page, setPage] = useState(1);

  const [filter, setFilter] =
    useState<OrderStatus | "all">("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    adminApi.getOrders(
      token,
      {
        page,
        limit: 20,
        status: filter === "all" ? undefined : filter,
      },
      controller.signal
    )
      .then((response) => {
        if (!controller.signal.aborted) {
          setOrders(response.data);
          setPagination(response.pagination);
          setError("");
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Unable to load orders.");
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [token, page, filter, refresh]);

  const updateStatus = async (order: AdminOrder) => {
    const nextStatus = NEXT_STATUS[order.status];

    if (
      !nextStatus ||
      order.paymentStatus !== "paid" ||
      updatingId
    ) {
      return;
    }

    setUpdatingId(order._id);
    setError("");
    setMessage("");

    try {
      const updated = await adminApi.updateOrderStatus(
        order._id,
        nextStatus,
        token
      );

      setOrders((current) =>
        current.map((item) =>
          item._id === updated._id ? updated : item
        )
      );

      setMessage("Order status updated successfully.");

      if (filter !== "all") {
        setSelectedId(null);
        setPage(1);
        setLoading(true);
        setRefresh((value) => value + 1);
      }
    } catch (err) {
      setError(
        isAxiosError(err)
          ? err.response?.data?.message ??
            "Unable to update order status."
          : "Unable to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const selectedOrder = orders.find(
    (order) => order._id === selectedId
  );

  const changePage = (nextPage: number) => {
    setSelectedId(null);
    setLoading(true);
    setPage(nextPage);
  };

  return (
    <div className="admin-section">
      <div className="admin-section-heading">
        <div>
          <h2>Order Management</h2>
          <p>Track and manage customer orders.</p>
        </div>

        <button
          className="admin-btn admin-btn-outline"
          disabled={loading || updatingId !== null}
          onClick={() => {
            setLoading(true);
            setRefresh((value) => value + 1);
          }}
        >
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="admin-error">{error}</p>
      )}

      {message && (
        <p role="status" className="admin-success">{message}</p>
      )}

      <div className="admin-toolbar">
        <select
          aria-label="Filter orders by status"
          value={filter}
          disabled={updatingId !== null}
          onChange={(event) => {
            setSelectedId(null);
            setLoading(true);
            setPage(1);
            setFilter(
              event.target.value as OrderStatus | "all"
            );
          }}
        >
          <option value="all">All Orders</option>

          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {getOrderStatusLabel(status)}
            </option>
          ))}
        </select>

        <span className="admin-muted">
          {pagination?.total ?? 0} orders
        </span>
      </div>

      <section className="admin-panel">
        {loading ? (
          <p role="status">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="admin-muted">No orders found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => {
                  const nextStatus = NEXT_STATUS[order.status];

                  return (
                    <tr key={order._id}>
                      <td>
                        #{order._id.slice(-8).toUpperCase()}
                      </td>

                      <td>
                        {order.deliveryDetails.fullName}
                      </td>

                      <td>{formatPrice(order.total)}</td>

                      <td>
                        <span
                          className={`admin-status ${order.paymentStatus}`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-status ${order.status}`}
                        >
                          {getOrderStatusLabel(order.status)}
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions">
                          <button
                            className="admin-btn admin-btn-outline"
                            onClick={() =>
                              setSelectedId(order._id)
                            }
                          >
                            Details
                          </button>

                          {nextStatus &&
                            order.paymentStatus === "paid" && (
                              <button
                                className="admin-btn"
                                disabled={updatingId !== null}
                                onClick={() =>
                                  void updateStatus(order)
                                }
                              >
                                {updatingId === order._id
                                  ? "Updating..."
                                  : getOrderStatusLabel(
                                      nextStatus
                                    )}
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="admin-pagination">
            <button
              className="admin-btn admin-btn-outline"
              disabled={
                page <= 1 ||
                loading ||
                updatingId !== null
              }
              onClick={() => changePage(page - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {pagination.totalPages}
            </span>

            <button
              className="admin-btn admin-btn-outline"
              disabled={
                page >= pagination.totalPages ||
                loading ||
                updatingId !== null
              }
              onClick={() => changePage(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>

      {selectedOrder && (
        <section className="admin-panel admin-order-details">
          <div className="admin-section-heading">
            <h2>
              Order #
              {selectedOrder._id.slice(-8).toUpperCase()}
            </h2>

            <button
              className="admin-btn admin-btn-outline"
              onClick={() => setSelectedId(null)}
            >
              Close
            </button>
          </div>

          <div className="admin-form-grid">
            <div>
              <h3>Delivery Details</h3>

              <p>{selectedOrder.deliveryDetails.fullName}</p>
              <p>{selectedOrder.deliveryDetails.phone}</p>
              <p>{selectedOrder.deliveryDetails.address}</p>

              <p>
                {selectedOrder.deliveryDetails.city},{" "}
                {selectedOrder.deliveryDetails.postalCode}
              </p>

              {selectedOrder.deliveryDetails.notes && (
                <p>
                  Notes: {selectedOrder.deliveryDetails.notes}
                </p>
              )}
            </div>

            <div>
              <h3>Order Information</h3>

              <p>
                Status:{" "}
                {getOrderStatusLabel(selectedOrder.status)}
              </p>

              <p>Payment: {selectedOrder.paymentStatus}</p>

              <p>
                Created:{" "}
                {new Date(
                  selectedOrder.createdAt
                ).toLocaleString()}
              </p>
            </div>
          </div>

          <h3>Order Items</h3>

          {selectedOrder.items.map((item, index) => (
            <div
              className="admin-order-item"
              key={`${item.name}-${index}`}
            >
              <div>
                <strong>
                  {item.quantity} × {item.name}
                </strong>

                {item.ingredients.length > 0 && (
                  <p className="admin-muted">
                    {item.ingredients
                      .map((ingredient) => ingredient.name)
                      .join(", ")}
                  </p>
                )}
              </div>

              <strong>{formatPrice(item.totalPrice)}</strong>
            </div>
          ))}

          <div className="admin-order-item">
            <span>Subtotal</span>
            <strong>
              {formatPrice(selectedOrder.subtotal)}
            </strong>
          </div>

          <div className="admin-order-item">
            <span>Delivery Fee</span>
            <strong>
              {formatPrice(selectedOrder.deliveryFee)}
            </strong>
          </div>

          <div className="admin-order-item admin-order-total">
            <strong>Total</strong>
            <strong>{formatPrice(selectedOrder.total)}</strong>
          </div>
        </section>
      )}
    </div>
  );
}
