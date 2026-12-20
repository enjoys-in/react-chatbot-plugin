import { describe, expect, it } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { VoiceOrb } from '../src/components/VoiceOrb';
import { VoiceCallCard } from '../src/components/VoiceCallCard';
import { VoiceCallStatus, type VoiceCallController, type VoiceCallSnapshot } from '../src/core/VoiceCall';

const idle: VoiceCallSnapshot = {
  status: VoiceCallStatus.Idle,
  muted: false,
  connectedAt: null,
  endedAt: null,
  digits: '',
} as VoiceCallSnapshot;

const controller = {
  getSnapshot: () => idle,
  subscribe: () => () => {},
  start: async () => {},
  hangup: () => {},
  toggleMute: () => {},
  setMuted: () => {},
  sendDtmf: () => {},
  getLocalStream: () => null,
  getRemoteStream: () => null,
} as unknown as VoiceCallController;

describe('VoiceOrb', () => {
  it('renders a decorative gradient orb at the given size', () => {
    const out = renderToStaticMarkup(<VoiceOrb size={40} />);
    expect(out).toContain('aria-hidden="true"');
    expect(out).toContain('width:40px');
    expect(out).toContain('radial-gradient');
    expect(out).toContain('#2792dc');
    expect(out).toContain('prefers-reduced-motion');
    expect(out).toContain('data-active="false"');
  });

  it('pulses when active and labels itself when given a label', () => {
    const out = renderToStaticMarkup(<VoiceOrb active label="Agent speaking" primaryColor="#f00" />);
    expect(out).toContain('data-active="true"');
    expect(out).toContain('cb-orb-ring');
    expect(out).toContain('role="img"');
    expect(out).toContain('aria-label="Agent speaking"');
  });

  it('shows an avatar image instead of the gradient fill', () => {
    expect(renderToStaticMarkup(<VoiceOrb avatarUrl="/a.png" />)).toContain('src="/a.png"');
  });
});

describe('VoiceCallCard consent', () => {
  it('leaves Start call enabled without consent', () => {
    const out = renderToStaticMarkup(<VoiceCallCard controller={controller} />);
    expect(out).not.toContain('type="checkbox"');
    expect(out).not.toMatch(/<button[^>]*disabled=""/);
  });

  it('disables Start call until the consent box is ticked', () => {
    const out = renderToStaticMarkup(
      <VoiceCallCard
        controller={controller}
        consent={{ label: 'I agree to the call Terms & Conditions', url: 'https://example.com/terms' }}
      />,
    );
    expect(out).toContain('type="checkbox"');
    expect(out).toContain('I agree to the call Terms &amp; Conditions');
    expect(out).toContain('href="https://example.com/terms"');
    expect(out).toContain('target="_blank"');
    expect(out).toMatch(/<button[^>]*disabled=""[^>]*aria-disabled="true"/);
  });
});
