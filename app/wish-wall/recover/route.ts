// A standalone document keeps analytics and advertising out of the recovery flow.
export function GET() {
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Recover your Wish Wall</title>
<script>
let secret = location.hash.slice(1);
history.replaceState(null, "", location.pathname);
</script>
<style>
body{background:#0f1433;color:#f3eee3;font:1.1rem/1.6 system-ui;max-width:27rem;margin:14vh auto;padding:1.5rem}
h1,a{color:#f1d593}h1{font:2.4rem Georgia,serif}button{background:#f1d593;color:#0f1433;padding:.7rem 1rem;font:inherit;border:2px solid #fff;border-radius:.45rem;box-shadow:3px 3px #fff}
</style></head><body><main>
<h1>Recover your wishes</h1>
<p>This one-time link opens your whole inbox and replaces this browser’s current Wish Wall session. Save its recovery link first if you need it.</p>
<button>Recover on this browser</button><p role="status"></p><a href="/wish-wall">Back to the Wish Wall</a>
</main><script>
const button = document.querySelector("button"), statusText = document.querySelector("p[role]");
if(!secret){button.disabled=true;statusText.textContent="Open your complete private link to recover your inbox."}
button.onclick=async()=>{
  button.disabled=true;
  try {
    const res=await fetch("/api/wall/recovery/redeem",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:secret})});
    const data=await res.json();
    if(res.ok){secret="";location.replace("/wish-wall#recovered");return}
    statusText.textContent=data.error;
  } catch {statusText.textContent="Check your connection and try again."}
  button.disabled=false;
};
</script></body></html>`, { headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex, nofollow",
    "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  } });
}
