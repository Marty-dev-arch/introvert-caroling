/**
 * /ads.txt: tells ad buyers that Google may sell ads on this site.
 * Built from NEXT_PUBLIC_ADSENSE_CLIENT; 404 until AdSense is set up.
 * (f08c47fec0942fa0 is Google's fixed certification authority id.)
 */
import { ADSENSE_CLIENT } from "@/lib/site";

export function GET() {
  if (!ADSENSE_CLIENT) return new Response("Not found", { status: 404 });
  const publisher = ADSENSE_CLIENT.replace(/^ca-/, "");
  return new Response(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
