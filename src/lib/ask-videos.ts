/**
 * 聞いてみるデモ（/ask/*）の動画 → 動画ポータルの slug。
 *
 * ae_sources.video_id には Vimeo 時代のIDが入ったままで、ここではそれを単なるキーとして使う
 * （Vimeo には接続しない）。表にない値はポータルの slug とみなすので、新しいインタビューは
 * video_id に slug をそのまま入れればよい。
 */
const SLUG_BY_VIDEO_ID: Record<string, string> = {
  '1222247699': '2e25c3cb52', // 清水さん 編集版A
  '1222248018': 'd0f1c2a548', // 清水さん 編集版B
  '1226310013': '1fb4ee7b49', // 清水さん フルインタビュー（いまページに出ているのはこれだけ）
};

export const askVideoSlug = (videoId: string): string => SLUG_BY_VIDEO_ID[videoId] ?? videoId;
