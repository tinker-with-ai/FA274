/* GA4 uses the public Measurement ID configured in products.js. */
(() => {
  "use strict";
  const id = typeof GOOGLE_ANALYTICS_ID === "string" ? GOOGLE_ANALYTICS_ID.trim().toUpperCase() : "";
  if (!/^G-[A-Z0-9]+$/.test(id)) return;
  const notice = document.getElementById("analytics-notice");
  if (notice) notice.hidden = false;
  // Local previews should not inflate the production property's traffic.
  if (location.protocol !== "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return;
  if (document.getElementById("google-analytics-tag")) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  const tag = document.createElement("script");
  tag.id = "google-analytics-tag";
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
  document.head.append(tag);
})();
