/**
 * TECH CREW Inc.（techcrew.co.jp）— 採用インタビュー動画。
 *
 * 2名 × 横型2本・縦型4〜5本 = 横型4本 / 縦型9本。すべて動画ポータル（video.move-ment.co）に
 * あり、`slug` はポータルの slug。2026-12 に Vimeo から移した（仕組みは portal-video.ts）。
 *
 * ## 出す動画を変えるときの手順
 *
 * 1. 下のスロットの `slug` のコメントを外す（= 公開してよい動画）。
 * 2. /recruitment のページ側で `pickVideos(TECHCREW_VERTICAL, [...])` に
 *    `key` を並べる。並び順はページ側が決める。
 *
 * JA と EN の /recruitment は両方このファイルを読んでいるので、ID の管理は
 * ここ1箇所で済む。`slug` が未入力のスロットは `pickVideos` / `readyVideos` が
 * 除外するので、空の iframe や壊れた枠が出ることはない。用意できたものから
 * 順に公開できる。
 *
 * 社名表記: ロゴとフッターの実物で確認済み。ロゴは **TECH CREW**（2語・大文字）、
 * フッターの著作権表示は **TECH CREW Inc.**。TechCrew と1語で詰めない。
 * 日本語の法人格表記（株式会社◯◯）は未確認 — サイト上に和文の社名を出すときは
 * 先に確認すること。事業内容はサービス業の現場で働く人向けの人材管理テクノロジー。
 *
 * 状況（2026-08 時点の記録。Vimeo 時代の話）:
 * - 縦型9本は公開可。うち4本を /recruitment に、野田S1・清水S1をトップページに出している。
 * - 横型4本はまだ出していない。清水A（1222247699）はトランスコード待ち、
 *   野田A（1222225510）は 2:45 以降に別フック候補が残った確認用の版。
 *   差し替え・確認が済むまで slug はコメントのまま。
 *   2026-12-08: 清水A を /recruitment のカルーセル先頭に公開（トップページから移した）。
 */

export type { VideoSlot } from './portal-video';
export { readyVideos, pickVideos, videoUrl } from './portal-video';
import type { VideoSlot } from './portal-video';

// 横型4本すべて公開中。清水B はヒーロー、ほか3本は /recruitment のカルーセル。
export const TECHCREW_HORIZONTAL: VideoSlot[] = [
  // A の Vimeo 説明欄には「末尾（2:45以降）に別のフック候補」と残っているが、尺は
  // 2:38 なので該当部分はすでに切られている。説明文の方が古い。
  { key: 'noda-a',    note: '野田さん — A「作りたいものを作る」 2:38', slug: '72e7c80a57' },
  { key: 'noda-b',    note: '野田さん — B「ぶつかることで」 2:50', slug: '8e83bb8777' },
  { key: 'shimizu-a', note: '清水さん — A「子育てしていてもレベルアップ」 3:47', slug: '2e25c3cb52' },
  // /recruitment のヒーロー（ページ最上部）で使用中。下のカルーセルには入れないこと。
  { key: 'shimizu-b', note: '清水さん — B「言ってもいい、やってもいい」 4:44', slug: 'd0f1c2a548' },
];

// 9本すべて公開可。どれをどこに出すかは各ページの pickVideos() の並びが決める。
// 野田S1・清水S1はトップページ（「文字や写真では伝わらない」セクション）で使用中。
export const TECHCREW_VERTICAL: VideoSlot[] = [
  { key: 'noda-s1',    note: '野田さん — S1「我」 0:34' },                             /* トップページで使用中 */ // slug: 'fca530304c'
  { key: 'noda-s2',    note: '野田さん — S2「ぶつかることで、いいものができる」 0:36', slug: 'e080266c0c' },
  { key: 'noda-s3',    note: '野田さん — S3「人生の中に、仕事がある」 1:02' },          // slug: '6755b14b7a'
  { key: 'noda-s4',    note: '野田さん — S4「迷ったら、まず話してみて」 0:29', slug: '5ddc83a4de' },
  { key: 'shimizu-s1', note: '清水さん — S1「輝いて成長したい人」 0:44' },              /* トップページで使用中 */ // slug: 'bd46583e83'
  { key: 'shimizu-s2', note: '清水さん — S2「歯車を動かす」 0:44' },                    // slug: 'e2ac11930d'
  { key: 'shimizu-s3', note: '清水さん — S3「自立している人が多い」 0:44', slug: 'e167680a63' },
  { key: 'shimizu-s4', note: '清水さん — S4「家庭が一番大事」 1:07', slug: '76df4b6351' },
  { key: 'shimizu-s5', note: '清水さん — S5「仕事もプライベートも全力で」 0:46' },      // slug: 'f0c5acee3b'
];
