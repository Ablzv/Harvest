/** Landing sahifaning o'z manzili. */
export const SITE_URL = "https://harvest-theta-fawn.vercel.app";

/**
 * Demo ilova manzili.
 * Demo Vercelga joylangach shu yerga yozing (masalan,
 * "https://harvest-demo.vercel.app"). Bo'sh bo'lsa, demo
 * tugmalari sahifadagi "Erta kirish" bo'limiga olib boradi.
 */
export const DEMO_URL = "";

/** Shaxsiy portfolio manzili (footer'da). */
export const PORTFOLIO_URL = "https://doniyorcoder.vercel.app";

/** Aloqa ma'lumotlari. */
export const EMAIL = "donni9883@gmail.com";
export const PHONE_HREF = "tel:+998331421224";
export const PHONE_DISPLAY = "+998 33 142 12 24";
export const TELEGRAM_URL = "https://t.me/ablazov1";
export const GITHUB_URL = "https://github.com/Ablzv";

/** Demo hali joylanmagan bo'lsa, tugmalar shu yerga tushadi. */
export const DEMO_FALLBACK = "#erta-kirish";

export const demoHref = DEMO_URL || DEMO_FALLBACK;

export const isDemoExternal = DEMO_URL.length > 0;
