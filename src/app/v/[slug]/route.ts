// /v/<slug> → いまの版の Bunny プレイヤーへリダイレクトする。仕組みと理由は src/lib/portal-video.ts。
import { NextResponse, type NextRequest } from 'next/server';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/supabase';

/** ポータル（crew-book）の Bunny Stream ライブラリ。crew-book の BUNNY_LIBRARY_ID と同じ値。 */
const BUNNY_LIBRARY = '797528';

/** ポータルでの差し替えがサイトに出るまでの最長時間（秒）。 */
const CACHE_SECONDS = 300;

/** サイト側から Bunny に引き継いでよいオプション。それ以外のクエリは捨てる。 */
const PASS_THROUGH = ['autoplay', 'muted', 'loop', 't', 'preload'] as const;

type VidPublic = { status: string; version?: { bunny_id: string } | null } | null;

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  // vid_public は crew-book の /embed と同じ公開用の関数。非公開・パスワード付きの動画は返さない。
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/vid_public`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_slug: params.slug, p_password: null }),
    next: { revalidate: CACHE_SECONDS },
  }).catch(() => null);

  const data: VidPublic = res?.ok ? await res.json() : null;
  const bunnyId = data?.status === 'ok' ? data.version?.bunny_id : undefined;
  if (!bunnyId) {
    // iframe の中に出るので、真っ白よりは一言あったほうがいい。短くキャッシュして、
    // 処理中の動画が準備できたらすぐ出るようにする。
    return new NextResponse('Video unavailable', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, s-maxage=60' },
    });
  }

  const q = new URLSearchParams({ autoplay: 'false', preload: 'true', responsive: 'true' });
  for (const k of PASS_THROUGH) {
    const val = req.nextUrl.searchParams.get(k);
    if (val !== null) q.set(k, val);
  }

  return NextResponse.redirect(`https://iframe.mediadelivery.net/embed/${BUNNY_LIBRARY}/${bunnyId}?${q}`, {
    status: 302,
    headers: { 'Cache-Control': `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=86400` },
  });
}
