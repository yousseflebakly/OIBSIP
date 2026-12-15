
import type { OrderStatus } from "../../types/order.types";

import {
  TRACKING_STEPS,
  getTrackingStep,
} from "../../utils/orderStatus";

import "./order-tracking.css";

interface OrderTrackingTimelineProps {
  status: OrderStatus;
}

export default function OrderTrackingTimeline({
  status,
}: OrderTrackingTimelineProps) {
  const currentStep = getTrackingStep(status);

  if (status === "cancelled") {
    return (
      <div className="tracking-notice tracking-notice--cancelled" role="status">
        <h3>Order Cancelled</h3>
        <p>This order has been cancelled.</p>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="tracking-notice tracking-notice--pending" role="status">
        <h3>Awaiting Payment</h3>
        <p>
          Tracking will begin once your payment
          has been confirmed.
        </p>
      </div>
    );
  }

  return (
    <section
      className="order-timeline"
      aria-label="Order progress"
    >
      <ol className="order-timeline__list">
        {TRACKING_STEPS.map((step, index) => {
          const isCompleted =
            index < currentStep ||
            status === "delivered";

          const isCurrent =
            index === currentStep &&
            status !== "delivered";

          const stepClass = isCompleted
            ? "completed"
            : isCurrent
              ? "current"
              : "upcoming";

          return (
            <li
              key={step.status}
              className={`order-timeline__step order-timeline__step--${stepClass}`}
              aria-current={
                isCurrent ? "step" : undefined
              }
            >
              <div
                className="order-timeline__indicator"
                aria-hidden="true"
              >
                {isCompleted ? "✓" : index + 1}
              </div>

              <div className="order-timeline__content">
                <h3>{step.label}</h3>

                <p>
                  {isCompleted || isCurrent
                    ? step.description
                    : "Waiting for previous steps."}
                </p>

                {isCurrent && (
                  <span className="order-timeline__badge">
                    In progress
                  </span>
                )}

                {isCompleted && (
                  <span className="order-timeline__completed-label">
                    Completed
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
