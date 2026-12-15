
export function getLowStockConfig() {
  const rawInterval = Number(
    process.env.LOW_STOCK_CHECK_INTERVAL_MINUTES ?? 5
  );

  const intervalMinutes =
    Number.isFinite(rawInterval) &&
    rawInterval >= 0.5 &&
    rawInterval <= 1440
      ? rawInterval
      : 5;

  return {
    enabled:
      process.env.LOW_STOCK_ALERTS_ENABLED !== "false",

    intervalMs: intervalMinutes * 60 * 1000,

    intervalMinutes,

    adminEmail:
      process.env.LOW_STOCK_ALERT_EMAIL?.trim() || "",
  };
}
