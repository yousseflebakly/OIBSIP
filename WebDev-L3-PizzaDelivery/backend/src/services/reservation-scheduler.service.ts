import {
  cleanupExpiredMockReservations,
} from "./reservation-cleanup.service.js";

const CLEANUP_INTERVAL_MS = 60 * 1000;

let timer: ReturnType<typeof setInterval> | null =
  null;

let isRunning = false;

async function runCleanup() {
  if (isRunning) {
    return;
  }

  isRunning = true;

  try {
    const releasedCount =
      await cleanupExpiredMockReservations();

    if (releasedCount > 0) {
      console.log(
        `Released ${releasedCount} expired reservations`
      );
    }
  } catch (error) {
    console.error(
      "Reservation cleanup failed:",
      error
    );
  } finally {
    isRunning = false;
  }
}

export function startReservationScheduler() {
  if (timer) {
    return;
  }

  void runCleanup();

  timer = setInterval(() => {
    void runCleanup();
  }, CLEANUP_INTERVAL_MS);

  timer.unref();

  console.log(
    "Inventory reservation scheduler started"
  );
}

export function stopReservationScheduler() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}