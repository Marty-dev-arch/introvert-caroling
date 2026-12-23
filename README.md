# Introvert Caroling

Send a Filipino Christmas carol to a friend’s door with a link. Pick up to four singers, choose a song and write a greeting. When your friend opens the door, the choir performs with animated instruments and karaoke lyrics.

![The E-Caroling invitation with a singing parol, Santa flying across the moon and the Start a carol button](docs/invitation.png)

## Make a carol

1. Choose your choir, colours and stage. The live preview shows the singers in the order you pick them.
2. Choose a carol, add your message and try the performance. You can also set an opening date or include a *pamasko* gift option.
3. Share the link. Your friend can open it in a browser, switch between English and Tagalog controls, cheer during the performance or send a carol back.

**Share with care.** Open shows your name at the door. Surprise, the default for new carols, saves the reveal for the finale. Your name is still encoded in the link. Anonymous omits both names and all payment fields. Anyone with the link can read your note. Personal carols need no account or database.

![The six-step builder with Santa, Penguin and Cat selected and a live preview of the choir](docs/choir.png)

## Christmas Wish Wall

Open a wrapped gift on the tree at `/wish-wall` or beside a name in the wish list. The lid lifts, sparks scatter and a midnight-blue letter unfolds with someone’s wish. Hold a reaction icon to see its meaning, then tap to send. Reduced motion opens the letter immediately and skips the reaction animation. When you publish, a falling star lands on your gift. An optional checkbox lets strangers send a choir to your private inbox. Choose Delete wish under My wishes to review a wish before removing it. Public wishes stay in the yearly archive. Private carols expire after 90 days. Save the one-time recovery link somewhere private.

Run `npm run dev:wall` for an isolated preview with an empty, temporary database. This mode skips Turnstile and clears every wish on restart. For a hosted Wall, enable Supabase Cron, run [the migration](supabase/migrations/wish_wall.sql) once in a new database and register your site hostname with Cloudflare Turnstile.

## Design

The invitation borrows its layout from a Christmas card. A *parol*, the Filipino star lantern, hangs above the greeting. Santa crosses the moon while the singers wait on the clouds. The caroler cards flip sideways into view as you scroll in either direction on supported browsers. With reduced motion enabled, the cards stay still and the sleigh rests in front of the moon.

| Element | Design choice |
| --- | --- |
| Editorial typography | Marcellus for headings, Nunito for instructions and Bagel Fat One for playful details on stage |
| Neo-brutalist controls | Cream outlines, solid offset shadows and numbered badges that show the singing order |
| Night palette | Midnight blue `#0F1433`, warm cream `#F3EEE3` and gold `#F1D593` |
| Five ornaments | Candy Cane, Mint Frost, Strawberry Milk, Gingerbread and Midnight Parol recolour the lantern, logo stars and footer Christmas lights. The chosen colours travel to the door and horizon in the shared carol. |

## Run locally

Use Node.js 26.x and npm. The project uses Next.js 16, React 19, TypeScript, Tailwind CSS 4 and the Web Audio API.

```sh
git clone https://github.com/Marty-dev-arch/introvert-caroling.git
cd introvert-caroling
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The first build downloads the fonts. The browser synthesizes the music when the recipient opens the door.

## Configuration

Personal carols run without an environment file. For local overrides, create `.env.local` in the project root. Use separate preview and production values on Vercel. Redeploy after changing them.

**All `NEXT_PUBLIC_` values are public.** Use only information you intend visitors to see. Keep credentials out of these variables.

| Variable | When to set it |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Set your canonical HTTPS address for page metadata and link previews. Leave it unset to use the Vercel host or localhost. |
| `NEXT_PUBLIC_CONTACT_NAME` | Public footer credit and contact page name |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public email link |
| `NEXT_PUBLIC_CONTACT_PHONE` | Public phone link. Preserve the leading zero if applicable. |
| `NEXT_PUBLIC_FAN_CAROLERS` | Set to `off` to hide the five fan-art singers. The ad-free default includes all 25 singers. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` and `NEXT_PUBLIC_ADSENSE_SLOT` | Leave both unset for an ad-free site. A valid publisher ID disables the fan-art singers. |

For the hosted Wall, set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Keep `SUPABASE_SECRET_KEY` and `TURNSTILE_SECRET_KEY` server-only. Use a separate test project and Turnstile hostname for development.

Unset contact fields stay hidden. The footer and contact page read the same values from [lib/site.ts](lib/site.ts).

## Development

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint |
| `npm run typecheck` | Generate Next.js route types and run TypeScript |
| `npm run dev:wall` | Run the Wall locally with an empty in-memory database |
| `npm test` | Test personal carols, Wall validation and PostgreSQL permissions |
| `npm run check:carols` | Check the melody range, bar lengths and lyric alignment |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

The [builder](components/builder) creates the greeting. [Payload handling](lib/payload.ts) prepares it for sharing. The [performance components](components/performance) run the door, choir, lyrics and reactions.

## Credits

See [CREDITS.md](CREDITS.md) for the artwork, melodies, fonts and licenses.
