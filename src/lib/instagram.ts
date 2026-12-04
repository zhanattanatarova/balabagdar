export const BALAHUB_INSTAGRAM_URL = "https://instagram.com/balahub_aktau";

export function instagramVideoUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || !["instagram.com", "www.instagram.com"].includes(url.hostname) || url.username || url.password || url.port) return null;
    if (!/^\/(?:reel|reels|p)\/[\w-]+\/?$/.test(url.pathname)) return null;
    url.hash = "";
    return url.toString();
  } catch { return null; }
}
