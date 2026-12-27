# CLAUDE.md

TesuTemo — Japanese testimonial video interview service website.

## Tech Stack

- Next.js 14 (App Router) + TypeScript + Tailwind CSS v3
- framer-motion for scroll animations
- lucide-react for icons
- Node v20 installed at `~/.local/node/bin` (add to PATH)

## Commands

```bash
export PATH="$HOME/.local/node/bin:$PATH"
npm run dev      # Dev server
npm run build    # Production build
```

## Structure

- `src/app/` — Pages (/, /recruitment, /municipality, /university, /case-study)
- `src/components/` — Header, Footer, FadeIn, ContactForm, RssFeed, SubpageLayout, PricingSection, etc.
- Brand colors: primary orange #e95228, accent blue/purple #7e91cf
- Clean, modern, professional Japanese business site
- Contact forms: `src/app/api/enquiry` sends each enquiry to Lead Hub (`LEAD_HUB_KEY` in Vercel), which emails it and saves it to the one jobs table in Notion. Spam check: `src/lib/spam.ts`. Visitors get an automatic thank-you in the page's language (`src/lib/thank-you-email.ts`), except likely sales pitches
- RSS feed from note.com/chris_moore

## SubpageLayout props (EN/JP subpages)

Key props: `heroTitle`, `heroSubtitle`, `problemHeading`, `problemSubheading`, `problems[]`, `problemConclusion`, `solutionTitle`, `solutionSubtitle`, `solutionPoints[]`, `videoSectionTitle`, `videoSectionSubtitle`, `videoHorizontalDesc`, `videoVerticalDesc`, `onlineFeatures[]`, `horizontalVideos[]`, `verticalVideos[]`, `locale`, `companyLabel`, `companyPlaceholder`

Problem → solution section: unified visual flow (problems list → ↓ arrow → red consequence card → "TesuTemo solves this" label → orange solution card). Locale-aware label: EN "TesuTemo solves this" / JP "テステモが解決します"

## EN subpage content notes

All 3 EN pages (university, recruitment, municipality) use natural English copy (not literal JP translation). Key style: contractions, em-dashes, "do any of these sound familiar?", "The result?" opener. Hero pattern: "Attract more of the [X] you want with real [Y] voices."

## PricingSection

- Both SNS Plan (¥120k) and SNS+上映 Plan (¥180k) show "per interviewee" / "1人につき" below the price
- No "1 Interview" bullet point (removed — redundant with per-person pricing label)
- Options (¥30k each): Interview Article + Full Interview Video
- Min 3 interviewees; 15% discount per person for 4+
- `whitespace-pre-line` removed from benefit card descriptions — text wraps naturally

## Video production (client testimonial videos)

This repo also drives the client testimonial video pipeline (Descript Studio
Sound → DaVinci Resolve → Remotion overlays → video portal). Reusable procedure and
hard-won gotchas — including the **required post-export loudness normalization**
(the Resolve preset undershoots to ~−18 LUFS; two-pass ffmpeg `loudnorm` to −16),
the **video portal upload** (crew.move-ment.co → Media → Videos; a new version keeps the
URL), and the **verify-before-upload** audio scan — are in
[VIDEO_PRODUCTION_WORKFLOW.md](VIDEO_PRODUCTION_WORKFLOW.md).

Project-specific status: [COMAS_HANDOFF.md](COMAS_HANDOFF.md). Overlay project:
[remotion/CLAUDE.md](remotion/CLAUDE.md).

## Videos on the site come from the video portal (not Vimeo)

Since 2026-12 every embed is a slug on the move-ment video portal (video.move-ment.co,
repo `kurikurikun/crew-book`, Bunny Stream behind it). Pages use `portalVideo('<slug>')`
→ `/v/<slug>`, and `src/app/v/[slug]/route.ts` redirects to the slug's current Bunny
player (5-min cache), so replacing a video in the portal updates the site. Reels and the
homepage marquee control the player via `src/lib/bunny-player.ts` (player.js). Details:
`src/lib/portal-video.ts`. Find a slug in the portal URL or Supabase `vid_projects`
(`vimeo_id` maps old Vimeo IDs). `/ask/techcrew` (AskDemo) maps the old
ids in `ae_sources` to slugs in `src/lib/ask-videos.ts`. The unlisted prototype pages in
`public/` (campus-voices, ijuu-voices, kurisu-town) use `/v/<slug>?autoplay=true`, with
stills in `public/video_thumbs/`.

Per-client lists: `src/lib/techcrew-videos.ts`, `src/lib/gaogao-videos.ts` (/recruitment
and the top page, JA + EN; where each video sits is noted in the file). A slot without a slug renders nothing, so partial delivery is safe.

## Deployment

- **`git push` to `origin` (kurikurikun/tesutemo) is the ONLY deploy path** — Vercel git integration connected 2026-07-05, every push to main auto-deploys production. Never use `vercel` CLI (removed from both Macs) — dirty-tree CLI deploys caused live sites to silently diverge from git.
- All assets referenced by pages must be committed to git.
