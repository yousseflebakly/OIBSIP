import type {} from "../types/razorpay.types";

let loadingPromise: Promise<boolean> | null =
  null;

export function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = new Promise<boolean>(
    (resolve) => {
      const script =
        document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.async = true;

      const timeout = window.setTimeout(() => {
        script.remove();
        loadingPromise = null;
        resolve(false);
      }, 15000);

      script.onload = () => {
        window.clearTimeout(timeout);

        const loaded = Boolean(window.Razorpay);

        if (!loaded) {
          script.remove();
          loadingPromise = null;
        }

        resolve(loaded);
      };

      script.onerror = () => {
        window.clearTimeout(timeout);
        script.remove();
        loadingPromise = null;
        resolve(false);
      };

      document.head.appendChild(script);
    }
  );

  return loadingPromise;
}