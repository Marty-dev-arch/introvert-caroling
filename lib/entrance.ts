/**
 * The create page's curtain entrance plays once per visit (browser session).
 * After that, <html data-entrance-seen> hides it (see create.css).
 */
export const ENTRANCE_KEY = "carol-entrance-seen";

/**
 * Runs in <head> before first paint, so a page load later in the visit never
 * shows the curtain, not even for a frame. Moving between pages without a
 * reload is handled by the Entrance component itself.
 */
export const ENTRANCE_INIT_SCRIPT = `try{if(sessionStorage.getItem(${JSON.stringify(ENTRANCE_KEY)}))document.documentElement.setAttribute("data-entrance-seen","")}catch(e){}`;
