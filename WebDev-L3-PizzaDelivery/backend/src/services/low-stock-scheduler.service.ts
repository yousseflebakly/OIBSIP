
import { getLowStockConfig } from "../config/low-stock.config.js";
import { checkLowStock } from "./low-stock.service.js";

let timer: ReturnType<typeof setInterval> | null =
  null;

let isRunning = false;

async function runLowStockCheck() {
  if (isRunning) {
    return;
  }

  isRunning = true;

  try {
    const sentCount = await checkLowStock();

    if (sentCount > 0) {
      console.log(
        `Sent ${sentCount} low stock notification(s)`
      );
    }
  } catch {
    console.error("Low stock monitoring failed");
  } finally {
    isRunning = false;
  }
}

export function startLowStockScheduler() {
  const config = getLowStockConfig();

  if (!config.enabled || timer) {
    return;
  }

  void runLowStockCheck();

  timer = setInterval(() => {
    void runLowStockCheck();
  }, config.intervalMs);

  timer.unref();

  console.log(
    `Low stock scheduler started (${config.intervalMinutes} minute interval)`
  );
}

export function stopLowStockScheduler() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
