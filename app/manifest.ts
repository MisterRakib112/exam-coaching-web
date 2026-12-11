import type { MetadataRoute } from "next";

/** Web app manifest: lets phones install the app to the home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "পরীক্ষা কোচিং · Exam Coaching",
    short_name: "পরীক্ষা কোচিং",
    description: "পরীক্ষা দাও, ফলাফল দেখো, দুর্বল অধ্যায় ঠিক করো। Take the exam, see your result, fix weak topics.",
    lang: "bn",
    start_url: "/bn",
    scope: "/",
    display: "standalone",
    background_color: "#f6f7f9",
    theme_color: "#0f5e63",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
