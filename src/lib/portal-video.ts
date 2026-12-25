/**
 * 動画はすべて自社の動画ポータル（video.move-ment.co, リポジトリ crew-book）に置いてある。
 * Vimeo はもう使っていない。
 *
 * サイト側が持つのはポータルの **slug** だけ。iframe の src は `/v/<slug>` で、
 * これは src/app/v/[slug]/route.ts が「いまの版」の Bunny プレイヤーへリダイレクトする。
 * ポータルで動画を差し替えれば、サイトは何も触らずに新しい版を出す（キャッシュ5分）。
 *
 * ポータルの /embed/<slug> を使わない理由: あちらは Bunny の iframe をもう一段
 * iframe で包んでいるので、縦型リールの「ミュート自動再生・ループ・音は1本だけ」の
 * 制御（player.js の postMessage）が中の Bunny まで届かない。リダイレクトなら
 * iframe の中身が Bunny のプレイヤーそのものになり、直接制御できる。
 *
 * slug の調べ方: ポータルの動画ページの URL（video.move-ment.co/v/<slug>）の末尾。
 * もしくは Supabase の vid_projects.slug（Vimeo から移したものは vimeo_id 列で引ける）。
 */

export type PlayerOptions = {
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  /** 開始位置（秒）。Bunny は整数しか受け付けず、小数だと黙って 0 になる。 */
  t?: number;
  /** false にすると、再生ボタンが押されるまで動画を読み込まない。 */
  preload?: boolean;
};

/** 埋め込みURL。オプションはクエリで渡し、/v ルートが Bunny に引き継ぐ。 */
export const portalVideo = (slug: string, opts: PlayerOptions = {}): string => {
  const q = new URLSearchParams();
  for (const [k, val] of Object.entries(opts)) if (val !== undefined) q.set(k, String(val));
  const qs = q.toString();
  return `/v/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`;
};

/** すでにある埋め込みURLにプレイヤーのオプションを足す（リールやベルト用）。 */
export const withPlayerOptions = (url: string, opts: PlayerOptions): string => {
  const q = new URLSearchParams();
  for (const [k, val] of Object.entries(opts)) if (val !== undefined) q.set(k, String(val));
  return `${url}${url.includes('?') ? '&' : '?'}${q}`;
};

/**
 * 案件ごとの動画リスト（techcrew-videos.ts など）が使うスロット。
 * slug が空のスロットは出さないので、並びを先に書いておいて後から埋められる。
 */
export type VideoSlot = {
  /** ページ側から指名するための安定したキー。 */
  key: string;
  /** どの動画のスロットかを人が読むためのラベル。表示はされない。 */
  note: string;
  /** ポータルの slug。空 = まだ出さない。 */
  slug?: string;
};

/** 埋まっているスロットだけを埋め込みURLに変換する。未入力は落とす。 */
export const readyVideos = (slots: VideoSlot[]): string[] =>
  slots.flatMap((s) => (s.slug ? [portalVideo(s.slug)] : []));

/**
 * 指定した `key` の順で埋め込みURLを返す。slug が入っていないスロットと、
 * 存在しない key は黙って飛ばす。
 */
export const pickVideos = (slots: VideoSlot[], keys: string[]): string[] => {
  const byKey = new Map(slots.map((s) => [s.key, s]));
  return keys.flatMap((k) => {
    const s = byKey.get(k);
    return s?.slug ? [portalVideo(s.slug)] : [];
  });
};

/** 1本だけ欲しいとき。slug がまだ入っていなければ undefined。 */
export const videoUrl = (slots: VideoSlot[], key: string): string | undefined =>
  pickVideos(slots, [key])[0];
