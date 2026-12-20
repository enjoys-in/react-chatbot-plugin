import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { isCallLive, VoiceCallStatus, type VoiceCallController } from '../core/VoiceCall';
import { motion, typography } from '../styles/theme';
import type { VoiceCallConsent } from '../types/home';

export interface VoiceCallCardProps {
  controller: VoiceCallController;
  /** Who the visitor is calling, e.g. "Support" or "Acme IVR". */
  agentName?: string;
  agentAvatar?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Accent for the agent waveform and highlights. Defaults to the theme primary. */
  accentColor?: string;
  startLabel?: string;
  /** Keys shown on the in-call keypad. */
  keypad?: string[];
  /** Checkbox the visitor must tick before **Start call** is enabled. */
  consent?: VoiceCallConsent;
}

const DEFAULT_KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
const START_GREEN = '#1FAD66';
const END_RED = '#E5484D';
const SECOND_MS = 1000;
const DEFAULT_CONSENT_LINK = 'View terms';

const STATUS_LINE: Record<VoiceCallStatus, string> = {
  [VoiceCallStatus.Idle]: '',
  [VoiceCallStatus.Connecting]: 'Connecting…',
  [VoiceCallStatus.Ringing]: 'Ringing…',
  [VoiceCallStatus.InCall]: '',
  [VoiceCallStatus.Ended]: 'Call ended',
  [VoiceCallStatus.Error]: 'Call failed',
};

function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / SECOND_MS));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const Svg: React.FC<{ d: string; size?: number; fill?: boolean }> = ({ d, size = 20, fill }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} aria-hidden="true">
    <path d={d} stroke={fill ? 'none' : 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PHONE = 'M15.5 20.5A13 13 0 0 1 3.5 8.5 3 3 0 0 1 6.4 5l1.7 3.4-2 1.6a9.6 9.6 0 0 0 4.9 4.9l1.6-2 3.4 1.7a3 3 0 0 1-.5 3.4Z';
const MIC = 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-6.5 9a6.5 6.5 0 0 0 13 0M12 18.5V21';
const MIC_OFF = 'M3 3l18 18M9 9v3a3 3 0 0 0 5.1 2.1M15 10V6a3 3 0 0 0-5.7-1.3M5.5 12a6.5 6.5 0 0 0 10.4 5.2M18.5 12a6.4 6.4 0 0 1-.4 2.2M12 18.5V21';
const KEYPAD = 'M6 5h.01M12 5h.01M18 5h.01M6 11h.01M12 11h.01M18 11h.01M6 17h.01M12 17h.01M18 17h.01M12 22h.01';

/** Live bar visualiser for one audio stream. Draws on a canvas so audio frames never re-render React. */
const Waveform: React.FC<{
  stream: MediaStream | null;
  audioContext: AudioContext | null;
  color: string;
  bars?: number;
}> = ({ stream, audioContext, color, bars = 32 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return;

    let analyser: AnalyserNode | null = null;
    let source: MediaStreamAudioSourceNode | null = null;
    if (stream && audioContext) {
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.75;
      source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
    }
    const bins = new Uint8Array(analyser?.frequencyBinCount ?? 0);
    const ink = getComputedStyle(canvas).color;
    let frame = 0;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr) canvas.width = w * dpr;
      if (canvas.height !== h * dpr) canvas.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = ink;

      if (analyser) analyser.getByteFrequencyData(bins);
      const gap = 3;
      const barW = Math.max(2, (w - gap * (bars - 1)) / bars);
      // Voice energy sits in the low bins; mirror them so the wave peaks in the middle.
      const usable = Math.max(1, Math.floor(bins.length * 0.45));
      const half = bars / 2;

      for (let i = 0; i < bars; i++) {
        const distance = Math.abs(i - half + 0.5) / half;
        const bin = Math.floor(distance * (usable - 1));
        const level = bins.length ? bins[bin] / 255 : 0;
        const barH = Math.max(3, level * h * (1 - distance * 0.35));
        const x = i * (barW + gap);
        const y = (h - barH) / 2;
        g.globalAlpha = 0.35 + level * 0.65;
        if (g.roundRect) {
          g.beginPath();
          g.roundRect(x, y, barW, barH, barW / 2);
          g.fill();
        } else {
          g.fillRect(x, y, barW, barH);
        }
      }
      frame = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(frame);
      source?.disconnect();
      analyser?.disconnect();
    };
  }, [stream, audioContext, color, bars]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: 36, display: 'block', color }} />;
};

const RoundButton: React.FC<{
  label: string;
  onClick: () => void;
  background: string;
  color: string;
  children: ReactNode;
}> = ({ label, onClick, background, color, children }) => (
  <button type="button" onClick={onClick} aria-label={label} style={roundWrap}>
    <span style={{ ...roundFace, background, color }}>{children}</span>
    <span style={{ ...typography.meta, color: 'var(--cb-ink-muted, #6C6F74)' }}>{label}</span>
  </button>
);

const roundWrap: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 6,
  border: 'none',
  background: 'transparent',
  padding: 0,
  cursor: 'pointer',
  font: 'inherit',
};

const roundFace: CSSProperties = {
  width: 48,
  height: 48,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: `background-color ${motion.control}, transform ${motion.control}`,
};

const Avatar: React.FC<{ src?: string; name: string; accent: string; ringing: boolean }> = ({
  src,
  name,
  accent,
  ringing,
}) => (
  <span
    style={{
      width: 44,
      height: 44,
      flex: '0 0 auto',
      borderRadius: '50%',
      background: accent,
      color: '#FFFFFF',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 600,
      overflow: 'hidden',
      animation: ringing ? 'cb-call-ring 1.4s ease-out infinite' : undefined,
      ['--cb-call-ring' as string]: accent,
    }}
  >
    {src ? (
      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    ) : (
      name.charAt(0).toUpperCase()
    )}
  </span>
);

export const VoiceCallCard: React.FC<VoiceCallCardProps> = ({
  controller,
  agentName = 'Support',
  agentAvatar,
  title = 'Talk to us',
  subtitle = 'Free browser call · no phone needed',
  accentColor = 'var(--cb-primary, #14161A)',
  startLabel = 'Start call',
  keypad = DEFAULT_KEYPAD,
  consent,
}) => {
  const [agreed, setAgreed] = useState(false);
  const canStart = !consent || agreed;
  const call = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
  const [now, setNow] = useState(() => Date.now());
  const [showKeypad, setShowKeypad] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [streams, setStreams] = useState<{ local: MediaStream | null; remote: MediaStream | null }>({
    local: null,
    remote: null,
  });

  const live = isCallLive(call.status);
  const inCall = call.status === VoiceCallStatus.InCall;

  useEffect(() => {
    if (!inCall) return;
    setStreams({ local: controller.getLocalStream(), remote: controller.getRemoteStream() });
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), SECOND_MS);
    return () => clearInterval(id);
  }, [inCall, controller]);

  useEffect(() => {
    if (live) return;
    setShowKeypad(false);
    setStreams({ local: null, remote: null });
  }, [live]);

  useEffect(() => () => void audioContext?.close().catch(() => undefined), [audioContext]);

  const start = () => {
    if (!canStart) return;
    // Created inside the click so the browser lets it play.
    if (!audioContext && typeof AudioContext !== 'undefined') setAudioContext(new AudioContext());
    else void audioContext?.resume();
    void controller.start();
  };

  const duration =
    call.connectedAt == null
      ? ''
      : formatDuration((inCall ? now : call.endedAt ?? now) - call.connectedAt);
  const statusLine = inCall ? duration : [STATUS_LINE[call.status], call.status === VoiceCallStatus.Ended ? duration : '']
    .filter(Boolean)
    .join(' · ');

  return (
    <div style={{ display: 'grid', gap: 14, color: 'var(--cb-ink, #14161A)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar src={agentAvatar} name={agentName} accent={accentColor} ringing={live && !inCall} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...typography.body, fontWeight: 600 }}>{live || call.status !== VoiceCallStatus.Idle ? agentName : title}</div>
          <div
            style={{
              ...typography.subtitle,
              color: call.status === VoiceCallStatus.Error ? END_RED : 'var(--cb-ink-muted, #6C6F74)',
              fontVariantNumeric: 'tabular-nums',
            }}
            aria-live="polite"
          >
            {call.status === VoiceCallStatus.Idle ? subtitle : statusLine}
          </div>
        </div>
        {inCall && call.muted && (
          <span
            style={{
              ...typography.meta,
              padding: '4px 8px',
              borderRadius: 999,
              background: 'var(--cb-hover, rgba(9,14,21,0.06))',
              color: 'var(--cb-ink-muted, #6C6F74)',
            }}
          >
            Muted
          </span>
        )}
      </div>

      {inCall && !showKeypad && (
        <div style={{ display: 'grid', gap: 10 }}>
          <WaveRow label={agentName}>
            <Waveform stream={streams.remote} audioContext={audioContext} color={accentColor} />
          </WaveRow>
          <WaveRow label="You">
            <Waveform
              stream={call.muted ? null : streams.local}
              audioContext={audioContext}
              color="var(--cb-ink, #14161A)"
            />
          </WaveRow>
        </div>
      )}

      {inCall && showKeypad && (
        <div style={{ display: 'grid', gap: 10 }}>
          <div
            style={{
              minHeight: 28,
              textAlign: 'center',
              fontSize: 22,
              letterSpacing: '0.12em',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {call.digits || ' '}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {keypad.map((key) => (
              <button key={key} type="button" onClick={() => controller.sendDtmf(key)} style={keyStyle}>
                {key}
              </button>
            ))}
          </div>
        </div>
      )}

      {live ? (
        <div style={{ display: 'flex', justifyContent: 'space-evenly', alignItems: 'flex-start' }}>
          {inCall && (
            <RoundButton
              label={call.muted ? 'Unmute' : 'Mute'}
              onClick={controller.toggleMute}
              background={call.muted ? 'var(--cb-ink, #14161A)' : 'var(--cb-hover, rgba(9,14,21,0.06))'}
              color={call.muted ? 'var(--cb-bg, #FFFFFF)' : 'var(--cb-ink, #14161A)'}
            >
              <Svg d={call.muted ? MIC_OFF : MIC} />
            </RoundButton>
          )}
          <RoundButton label="End call" onClick={controller.hangup} background={END_RED} color="#FFFFFF">
            <span style={{ display: 'flex', transform: 'rotate(135deg)' }}>
              <Svg d={PHONE} />
            </span>
          </RoundButton>
          {inCall && (
            <RoundButton
              label={showKeypad ? 'Hide' : 'Keypad'}
              onClick={() => setShowKeypad((v) => !v)}
              background={showKeypad ? 'var(--cb-ink, #14161A)' : 'var(--cb-hover, rgba(9,14,21,0.06))'}
              color={showKeypad ? 'var(--cb-bg, #FFFFFF)' : 'var(--cb-ink, #14161A)'}
            >
              <Svg d={KEYPAD} />
            </RoundButton>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {consent && (
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer', ...typography.subtitle, color: 'var(--cb-ink-muted, #6C6F74)' }}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                style={{ margin: '3px 0 0', accentColor, flex: '0 0 auto' }}
              />
              <span>
                {consent.label}
                {consent.url && (
                  <>
                    {' '}
                    <a href={consent.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cb-ink, #14161A)', textDecoration: 'underline' }}>
                      {consent.linkLabel ?? DEFAULT_CONSENT_LINK}
                    </a>
                  </>
                )}
              </span>
            </label>
          )}
          <button
            type="button"
            onClick={start}
            disabled={!canStart}
            aria-disabled={!canStart}
            style={{
              width: '100%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '11px 16px',
              border: 'none',
              borderRadius: 12,
              background: START_GREEN,
              color: '#FFFFFF',
              ...typography.body,
              fontWeight: 600,
              fontFamily: 'inherit',
              cursor: canStart ? 'pointer' : 'not-allowed',
              opacity: canStart ? 1 : 0.5,
              transition: `opacity ${motion.control}`,
            }}
          >
            <Svg d={PHONE} size={18} />
            {call.status === VoiceCallStatus.Error ? 'Try again' : startLabel}
          </button>
        </div>
      )}
    </div>
  );
};

const WaveRow: React.FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '56px 1fr', alignItems: 'center', gap: 8 }}>
    <span style={{ ...typography.meta, color: 'var(--cb-ink-muted, #6C6F74)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
      {label}
    </span>
    {children}
  </div>
);

const keyStyle: CSSProperties = {
  height: 44,
  borderRadius: 12,
  border: '1px solid var(--cb-border, rgba(9,14,21,0.08))',
  background: 'transparent',
  color: 'inherit',
  font: 'inherit',
  fontSize: 18,
  fontWeight: 500,
  cursor: 'pointer',
};
