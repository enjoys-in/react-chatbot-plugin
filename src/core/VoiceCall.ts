// ─── Voice Call Controller ───────────────────────────────────────
// Headless wrapper around @enjoys/voice-widget: one call, observable state,
// mute and DTMF, plus the live audio streams for visualisers. Shared by
// voiceCallPlugin (chat announcements) and <VoiceCallCard /> (UI).

export const VoiceCallStatus = {
  Idle: 'idle',
  Connecting: 'connecting',
  Ringing: 'ringing',
  InCall: 'in-call',
  Ended: 'ended',
  Error: 'error',
} as const;

export type VoiceCallStatus = (typeof VoiceCallStatus)[keyof typeof VoiceCallStatus];

const WidgetState = {
  Validating: 'validating',
  Invalid: 'invalid',
  Idle: 'idle',
  Connecting: 'connecting',
  Ringing: 'ringing',
  InCall: 'in-call',
  Ended: 'ended',
  Error: 'error',
} as const;

export interface VoiceCallSnapshot {
  status: VoiceCallStatus;
  muted: boolean;
  /** Epoch ms the call was answered; `null` until then. */
  connectedAt: number | null;
  /** Epoch ms the last call ended; `null` while one is live. */
  endedAt: number | null;
  /** DTMF tones sent during the current call. */
  digits: string;
  error: Error | null;
}

export interface VoiceCallOptions {
  /** Publishable key (pk_…) bound to your allowed origins. */
  publicKey?: string;
  /** Voice API origin, e.g. https://voice.yourdomain.com. */
  apiBase?: string;
  accentColor?: string;
  title?: string;
  /** How long `ended` / `error` stay visible before returning to `idle` (ms). Default 2500. */
  settleMs?: number;
  onState?: (state: string) => void;
  onError?: (error: Error) => void;
}

export interface VoiceCallController {
  getSnapshot: () => VoiceCallSnapshot;
  subscribe: (listener: () => void) => () => void;
  start: () => Promise<void>;
  hangup: () => void;
  sendDtmf: (tone: string) => void;
  setMuted: (muted: boolean) => void;
  toggleMute: () => void;
  /** The visitor's microphone as sent on the call. */
  getLocalStream: () => MediaStream | null;
  /** The agent / IVR audio received on the call. */
  getRemoteStream: () => MediaStream | null;
  destroy: () => void;
}

interface VoiceWidget {
  ready: Promise<unknown>;
  startCall: () => void | Promise<void>;
  hangup?: () => void;
  sendDtmf?: (tone: string) => void;
  destroy?: () => void;
}

interface VoiceWidgetModule {
  CallWidget: {
    init: (options: {
      publicKey: string;
      apiBase?: string;
      autoButton?: boolean;
      accentColor?: string;
      title?: string;
      onState?: (state: string) => void;
      onError?: (error: Error) => void;
    }) => VoiceWidget;
  };
}

/** The widget keeps its SIP session private; reach it defensively. */
interface WidgetInternals {
  call?: {
    session?: { sessionDescriptionHandler?: { peerConnection?: RTCPeerConnection } };
  };
}

// Placeholder credentials — swap for a real pk_… key + API origin in prod.
export const DEFAULT_VOICE_PUBLIC_KEY = 'pk_live_f4cddb9dee02a555d6fe3db8b07d441b';
// apiBase is the ORIGIN only — the widget appends /api/n/widget/* itself.
export const DEFAULT_VOICE_API_BASE = 'https://api.voice.enjoys.in';

const DEFAULT_SETTLE_MS = 2500;

const INITIAL: VoiceCallSnapshot = {
  status: VoiceCallStatus.Idle,
  muted: false,
  connectedAt: null,
  endedAt: null,
  digits: '',
  error: null,
};

const LIVE: ReadonlySet<VoiceCallStatus> = new Set([
  VoiceCallStatus.Connecting,
  VoiceCallStatus.Ringing,
  VoiceCallStatus.InCall,
]);

export function isCallLive(status: VoiceCallStatus): boolean {
  return LIVE.has(status);
}

function toError(err: unknown, fallback: string): Error {
  return err instanceof Error ? err : new Error(fallback);
}

export function createVoiceCall(options: VoiceCallOptions = {}): VoiceCallController {
  const {
    publicKey = DEFAULT_VOICE_PUBLIC_KEY,
    apiBase = DEFAULT_VOICE_API_BASE,
    accentColor,
    title,
    settleMs = DEFAULT_SETTLE_MS,
    onState,
    onError,
  } = options;

  let snapshot = INITIAL;
  let widget: VoiceWidget | null = null;
  let loading: Promise<VoiceWidget | null> | null = null;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  const set = (patch: Partial<VoiceCallSnapshot>) => {
    snapshot = { ...snapshot, ...patch };
    listeners.forEach((l) => l());
  };

  const settle = () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (!isCallLive(snapshot.status)) set({ status: VoiceCallStatus.Idle, error: null });
    }, settleMs);
  };

  const finish = (status: typeof VoiceCallStatus.Ended | typeof VoiceCallStatus.Error, error: Error | null = null) => {
    if (!isCallLive(snapshot.status) && status === VoiceCallStatus.Ended) return;
    set({ status, error, endedAt: Date.now(), muted: false });
    settle();
  };

  const fail = (err: unknown, fallback: string) => {
    const error = toError(err, fallback);
    onError?.(error);
    finish(VoiceCallStatus.Error, error);
  };

  const peerConnection = (): RTCPeerConnection | null =>
    (widget as WidgetInternals | null)?.call?.session?.sessionDescriptionHandler?.peerConnection ?? null;

  const trackStream = (tracks: (MediaStreamTrack | null)[]): MediaStream | null => {
    const audio = tracks.filter((t): t is MediaStreamTrack => !!t && t.kind === 'audio');
    return audio.length ? new MediaStream(audio) : null;
  };

  const getLocalStream = () => {
    const pc = peerConnection();
    return pc ? trackStream(pc.getSenders().map((s) => s.track)) : null;
  };

  const getRemoteStream = () => {
    const pc = peerConnection();
    return pc ? trackStream(pc.getReceivers().map((r) => r.track)) : null;
  };

  const applyMute = (muted: boolean) => {
    peerConnection()?.getSenders().forEach((s) => {
      if (s.track?.kind === 'audio') s.track.enabled = !muted;
    });
  };

  const setMuted = (muted: boolean) => {
    applyMute(muted);
    set({ muted });
  };

  const handleWidgetState = (state: string) => {
    onState?.(state);
    const abandoned = !isCallLive(snapshot.status);
    if (abandoned && (state === WidgetState.Ringing || state === WidgetState.InCall)) {
      widget?.hangup?.();
      return;
    }
    switch (state) {
      case WidgetState.Connecting:
        if (snapshot.status !== VoiceCallStatus.Connecting) set({ status: VoiceCallStatus.Connecting });
        break;
      case WidgetState.Ringing:
        set({ status: VoiceCallStatus.Ringing });
        break;
      case WidgetState.InCall:
        set({ status: VoiceCallStatus.InCall, connectedAt: Date.now() });
        applyMute(snapshot.muted);
        break;
      case WidgetState.Ended:
        finish(VoiceCallStatus.Ended);
        break;
      case WidgetState.Error:
      case WidgetState.Invalid:
        if (isCallLive(snapshot.status)) finish(VoiceCallStatus.Error, new Error('The call could not be completed'));
        break;
    }
  };

  const ensureWidget = (): Promise<VoiceWidget | null> => {
    if (widget) return Promise.resolve(widget);
    if (loading) return loading;

    loading = (async () => {
      try {
        const mod = (await import('@enjoys/voice-widget')) as unknown as VoiceWidgetModule;
        const w = mod.CallWidget.init({
          publicKey,
          apiBase,
          autoButton: false,
          accentColor,
          title,
          onState: handleWidgetState,
          onError: (err) => fail(err, 'The call could not be connected'),
        });
        widget = w;
        await w.ready;
        return w;
      } catch (err) {
        widget?.destroy?.();
        widget = null;
        fail(err, 'Voice calling is unavailable right now');
        return null;
      } finally {
        loading = null;
      }
    })();

    return loading;
  };

  return {
    getSnapshot: () => snapshot,

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    async start() {
      if (isCallLive(snapshot.status)) return;
      clearTimeout(settleTimer);
      set({ ...INITIAL, status: VoiceCallStatus.Connecting });
      const w = await ensureWidget();
      if (!w || snapshot.status !== VoiceCallStatus.Connecting) return;
      try {
        await w.startCall();
      } catch (err) {
        fail(err, 'The call could not be started');
      }
    },

    hangup() {
      if (!isCallLive(snapshot.status)) return;
      widget?.hangup?.();
      finish(VoiceCallStatus.Ended);
    },

    sendDtmf(tone) {
      if (snapshot.status !== VoiceCallStatus.InCall) return;
      widget?.sendDtmf?.(tone);
      set({ digits: snapshot.digits + tone });
    },

    setMuted,
    toggleMute: () => setMuted(!snapshot.muted),

    getLocalStream,
    getRemoteStream,

    destroy() {
      clearTimeout(settleTimer);
      widget?.hangup?.();
      widget?.destroy?.();
      widget = null;
      listeners.clear();
      snapshot = INITIAL;
    },
  };
}
