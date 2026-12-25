/**
 * Bunny Stream のプレイヤーを iframe の外から動かす、player.js プロトコルの最小クライアント。
 * 縦型リール（VerticalReel）、トップの帯（VerticalMarquee）、聞いてみるデモ（AskDemo）が使う。以前の @vimeo/player の
 * 代わりで、両コンポーネントから見た形（play / pause / setMuted）は同じにしてある。
 *
 * 公式の playerjs ライブラリを使わない理由: あれは iframe の src からオリジンを決めて
 * 返事を照合するが、ここの src は /v/<slug>（自サイト）で、リダイレクト後の中身は
 * iframe.mediadelivery.net。オリジンが食い違って返事をすべて捨ててしまう。
 * ここでは返事を「その iframe の window から来たか」で照合する。
 *
 * プロトコル: https://github.com/embedly/player.js/blob/master/SPEC.rst
 */

export type ControlledPlayer = {
  play: () => Promise<void>;
  pause: () => Promise<void>;
  setMuted: (muted: boolean) => Promise<void>;
  /** 一時停止中か。プレイヤーが答えなければ undefined。 */
  getPaused: () => Promise<boolean | undefined>;
  /**
   * 再生位置を動かす。再生前でも効き、その位置の画面で止まって待つ。
   * 動画の長さが分かる前の命令を Bunny は黙って捨てるので、本当に動くまで送り直す。
   * 動いたときに resolve する。途中で別の位置を指定し直すと、前の分はその時点で resolve する。
   */
  setCurrentTime: (seconds: number) => Promise<void>;
  /** プレイヤーのイベントを受け取る。'ready' と 'timeupdate' を使っている。 */
  on: (event: string, cb: (value: unknown) => void) => void;
  destroy: () => void;
};

const CONTEXT = 'player.js';
const VERSION = '0.0.11';
/** ready が来ないプレイヤーでも、読み込み後これだけ待ったら命令を流し始める。 */
const READY_FALLBACK_MS = 1500;
const GETTER_TIMEOUT_MS = 1500;
const SEEK_RETRY_MS = 400;
/** 目標からこの秒数以内なら「動いた」とみなす。 */
const SEEK_TOLERANCE_SEC = 2;

type Msg = { context?: string; event?: string; listener?: string; value?: unknown };

let seq = 0;

export function createPlayer(iframe: HTMLIFrameElement): ControlledPlayer {
  let ready = false;
  let destroyed = false;
  const queue: Array<() => void> = [];
  const pending = new Map<string, (value: unknown) => void>();
  const handlers = new Map<string, Array<(value: unknown) => void>>();

  const post = (method: string, value?: unknown, listener?: string) => {
    const win = iframe.contentWindow;
    if (!win) return;
    // 送り先は '*'。中身はリダイレクト先の Bunny で、src からはオリジンが分からない。
    // 送るのは再生の命令だけで、秘密は含まない。
    win.postMessage(JSON.stringify({ context: CONTEXT, version: VERSION, method, value, listener }), '*');
  };

  const flush = () => {
    if (ready || destroyed) return;
    ready = true;
    queue.splice(0).forEach((fn) => fn());
  };

  const send = (method: string, value?: unknown) =>
    new Promise<void>((resolve) => {
      const run = () => {
        post(method, value);
        resolve();
      };
      if (ready) run();
      else queue.push(run);
    });

  const subscribe = (event: string, cb: (value: unknown) => void) => {
    const cbs = handlers.get(event);
    if (cbs) cbs.push(cb);
    else {
      handlers.set(event, [cb]);
      if (ready && event !== 'ready') post('addEventListener', event);
    }
  };

  // まだ着いていない頭出しの目標。再生するまで動画を読み込まない端末でも、
  // 再生が始まった時点でここへ動く。
  let seekTarget: number | null = null;
  let seekDone: (() => void) | undefined;
  let seekRetry: ReturnType<typeof setInterval> | undefined;
  let watchingTime = false;
  const settleSeek = () => {
    clearInterval(seekRetry);
    seekDone?.();
    seekDone = undefined;
  };
  /** 頭出しの途中なら true。まだ目標に着いていなければ送り直す。 */
  const seeking = (value: unknown): boolean => {
    if (seekTarget === null) return false;
    const seconds = (value as { seconds?: number } | undefined)?.seconds;
    if (seconds !== undefined && Math.abs(seconds - seekTarget) <= SEEK_TOLERANCE_SEC) {
      seekTarget = null;
      settleSeek();
      return false;
    }
    post('setCurrentTime', seekTarget);
    return true;
  };
  const setCurrentTime = (seconds: number) =>
    new Promise<void>((resolve) => {
      settleSeek();
      if (!watchingTime) {
        watchingTime = true;
        subscribe('timeupdate', () => {});
      }
      seekTarget = seconds;
      seekDone = resolve;
      send('setCurrentTime', seconds);
      seekRetry = setInterval(() => {
        if (ready && seekTarget !== null) post('setCurrentTime', seekTarget);
      }, SEEK_RETRY_MS);
    });

  const onMessage = (e: MessageEvent) => {
    if (e.source !== iframe.contentWindow) return;
    let msg: Msg;
    try {
      msg = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
    } catch {
      return;
    }
    if (!msg || msg.context !== CONTEXT) return;
    if (msg.event === 'ready') {
      // 購読はプレイヤーが準備できてからでないと届かない。
      for (const event of Array.from(handlers.keys())) if (event !== 'ready') post('addEventListener', event);
      flush();
    }
    // 頭出しが着くまでの timeupdate は古い位置なので、呼び出し側には渡さない。
    if (msg.event === 'timeupdate' && seeking(msg.value)) return;
    if (msg.event) handlers.get(msg.event)?.forEach((cb) => cb(msg.value));
    if (msg.listener && pending.has(msg.listener)) {
      pending.get(msg.listener)!(msg.value);
      pending.delete(msg.listener);
    }
  };

  window.addEventListener('message', onMessage);
  let fallback: ReturnType<typeof setTimeout> | undefined;
  const onLoad = () => {
    fallback = setTimeout(flush, READY_FALLBACK_MS);
  };
  iframe.addEventListener('load', onLoad);

  return {
    play: () => send('play'),
    pause: () => send('pause'),
    setMuted: (muted) => send(muted ? 'mute' : 'unmute'),
    setCurrentTime,
    on: subscribe,
    getPaused: () =>
      new Promise((resolve) => {
        const id = `tt${++seq}`;
        const timer = setTimeout(() => {
          pending.delete(id);
          resolve(undefined);
        }, GETTER_TIMEOUT_MS);
        pending.set(id, (value) => {
          clearTimeout(timer);
          resolve(typeof value === 'boolean' ? value : undefined);
        });
        const run = () => post('getPaused', undefined, id);
        if (ready) run();
        else queue.push(run);
      }),
    destroy: () => {
      destroyed = true;
      window.removeEventListener('message', onMessage);
      iframe.removeEventListener('load', onLoad);
      if (fallback) clearTimeout(fallback);
      clearInterval(seekRetry);
      pending.clear();
      handlers.clear();
      queue.length = 0;
    },
  };
}

/**
 * 音つきで再生し、ブラウザに拒否されたかを返す。Vimeo SDK の play() が reject して
 * いたのと同じ判定を、少し待ってから一時停止状態を聞くことで代わりにする。
 * 答えが返ってこない場合は「拒否されていない」とみなす（勝手にミュートへ戻さない）。
 */
export async function playWithSound(player: ControlledPlayer): Promise<boolean> {
  await player.setMuted(false);
  await player.play();
  await new Promise((r) => setTimeout(r, 800));
  return (await player.getPaused()) !== true;
}
