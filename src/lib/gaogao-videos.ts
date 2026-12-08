/**
 * GAOGAO株式会社 — 採用インタビュー動画（2026-12 撮影・納品）。
 *
 * 横型2本 / 縦型4本。動画ポータル（video.move-ment.co）の「Tesutemo / GaoGao」フォルダ。
 * `slug` はポータルの slug。**まだどのページにも載せていない**（2026-12-08 時点）。
 * 載せるときは /recruitment（JA・EN）で pickVideos() に key を並べる。
 * 仕組みは techcrew-videos.ts と同じ（slug を空にしたスロットは出ない）。
 *
 * 別件の注意: GAOGAO の手島さん（共同創業者兼グループCEO）は Comas の導入事例
 * （/case-study）にも出ているが、あちらは Comas の案件で、ここの動画とは別物。
 */

import type { VideoSlot } from './portal-video';

export const GAOGAO_HORIZONTAL: VideoSlot[] = [
  { key: 'a', note: 'A「自分から手を挙げる」 3:38', slug: '26-12-6-gaogao-a' },
  { key: 'b', note: 'B「一機能のプロデューサー」 4:15', slug: '26-12-6-gaogao-b' },
];

export const GAOGAO_VERTICAL: VideoSlot[] = [
  { key: 's1', note: 'S1「一機能のプロデューサー」 0:49', slug: '26-12-7-gaogao-s1' },
  { key: 's2', note: 'S2「代表にDMしてみた」 0:48', slug: '26-12-7-gaogao-s2-dm' },
  { key: 's3', note: 'S3「多国籍チームで気づくこと」 0:40', slug: '26-12-7-gaogao-s3' },
  { key: 's4', note: 'S4「台湾で開発合宿」 0:48', slug: '26-12-7-gaogao-s4' },
];
