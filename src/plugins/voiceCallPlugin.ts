// ─── Voice Call Plugin ───────────────────────────────────────────
// Lets a visitor place a real browser WebRTC call from the chat through
// @enjoys/voice-widget (optional dependency, loaded on the first call).
//
// A call starts on a `voice:call` event or a quick reply whose value equals
// `triggerValue`; `voice:hangup` ends it. Pass the same `controller` to
// <VoiceCallCard /> to drive the call from the home screen as well.

import type { ChatPlugin, PluginContext, ChatPluginEvent } from '../types/plugin';
import {
  createVoiceCall,
  isCallLive,
  VoiceCallStatus,
  type VoiceCallController,
  type VoiceCallOptions,
} from '../core/VoiceCall';

export interface VoiceCallPluginOptions extends VoiceCallOptions {
  /** Share a controller with <VoiceCallCard />. One is created when omitted. */
  controller?: VoiceCallController;
  /** Quick-reply value that starts a call when selected (default: '__voice_call__'). */
  triggerValue?: string;
  /** Emit a bot message for each call stage (default: true). */
  announce?: boolean;
}

export const VoiceCallEvent = {
  Call: 'voice:call',
  Hangup: 'voice:hangup',
  State: 'voice:state',
  Error: 'voice:error',
} as const;

const ANNOUNCEMENTS: Partial<Record<VoiceCallStatus, string>> = {
  [VoiceCallStatus.Connecting]: '📞 Connecting your call…',
  [VoiceCallStatus.Ringing]: '📞 Ringing…',
  [VoiceCallStatus.InCall]: '✅ Call connected.',
  [VoiceCallStatus.Ended]: '📴 Call ended.',
};

export const VOICE_CALL_PLUGIN_NAME = 'voiceCall';

export interface VoiceCallPlugin extends ChatPlugin {
  /** The call this plugin drives; the home screen renders a card for it. */
  voiceCall: VoiceCallController;
}

/** The controller of the first `voiceCallPlugin` in `plugins`, if any. */
export function getVoiceCall(plugins?: ChatPlugin[]): VoiceCallController | undefined {
  const found = plugins?.find((p) => p.name === VOICE_CALL_PLUGIN_NAME) as VoiceCallPlugin | undefined;
  return found?.voiceCall;
}

export function voiceCallPlugin(options: VoiceCallPluginOptions = {}): VoiceCallPlugin {
  const { controller: shared, triggerValue = '__voice_call__', announce = true, ...callOptions } = options;
  const controller = shared ?? createVoiceCall(callOptions);
  let unsubscribe: (() => void) | undefined;

  const watch = (ctx: PluginContext) => {
    let previous = controller.getSnapshot().status;
    unsubscribe = controller.subscribe(() => {
      const { status, error } = controller.getSnapshot();
      if (status === previous) return;
      const wasLive = isCallLive(previous);
      previous = status;
      ctx.emit(VoiceCallEvent.State, status);

      if (status === VoiceCallStatus.Error) {
        ctx.emit(VoiceCallEvent.Error, error);
        if (announce) ctx.addBotMessage('⚠️ Sorry, the call could not be connected.');
        return;
      }
      const text = ANNOUNCEMENTS[status];
      if (announce && text && (status !== VoiceCallStatus.Ended || wasLive)) ctx.addBotMessage(text);
    });
  };

  return {
    name: VOICE_CALL_PLUGIN_NAME,
    voiceCall: controller,

    // The widget (and the mic prompt) is only created on the first call.
    onInit: watch,

    onEvent(event: ChatPluginEvent) {
      switch (event.type) {
        case VoiceCallEvent.Call:
          void controller.start();
          break;
        case VoiceCallEvent.Hangup:
          controller.hangup();
          break;
        case 'quickReply': {
          const value = (event.payload as { value?: string } | undefined)?.value;
          if (value === triggerValue) void controller.start();
          break;
        }
      }
    },

    onDestroy() {
      unsubscribe?.();
      if (shared) controller.hangup();
      else controller.destroy();
    },
  };
}
