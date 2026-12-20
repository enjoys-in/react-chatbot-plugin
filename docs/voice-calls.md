# Voice Calls

Let a visitor call you **from the browser**: no phone and no app. A call runs over
WebRTC through the optional [`@enjoys/voice-widget`](https://www.npmjs.com/package/@enjoys/voice-widget)
package and connects to a number or IVR locked to your publishable key.

Three pieces work together:

| Piece | What it does |
|-------|--------------|
| `voiceCallPlugin()` | Installs calling in `<ChatBot />`. It starts calls from quick replies or events and posts each stage in the chat |
| Home-screen call card | Appears **automatically** on the home screen when the plugin is installed |
| `createVoiceCall()` | The call controller with no UI. Use it to build your own call screen or share one call between places |

## Install

```bash
npm i @enjoys/react-chatbot-plugin @enjoys/voice-widget
```

`@enjoys/voice-widget` is loaded only when the first call starts, so the microphone prompt doesn't appear until then.

## Quick start

```tsx
import { ChatBot, voiceCallPlugin } from '@enjoys/react-chatbot-plugin';

<ChatBot
  homeScreen={{ greeting: 'Hi there 👋', tagline: 'Call or chat with us' }}
  plugins={[
    voiceCallPlugin({
      publicKey: 'pk_live_xxxxxxxx',            // bound to your allowed origins
      apiBase: 'https://voice.yourdomain.com',  // origin only
    }),
  ]}
/>;
```

That's all you need. The home screen now shows a call card:

| Stage | What the visitor sees |
|-------|----------------------|
| Idle | Heading, subtitle and a green **Start call** button |
| Connecting / Ringing | Pulsing avatar and **End call** |
| In call | Running `mm:ss` timer, live waveforms for **You** and the agent/IVR, **Mute**, **Keypad** and **End call** |
| Keypad | 0–9, `*` and `#` send DTMF tones to IVR menus; pressed digits are shown above the pad |
| Ended | "Call ended · 01:12", then back to idle |
| Failed | "Call failed" and **Try again** |

The chat also logs each stage ("📞 Ringing…", "✅ Call connected.", "📴 Call ended."),
so the transcript shows the call even when it was started from the home screen.

## Customising the home-screen card

```tsx
homeScreen={{
  voiceCall: {
    title: 'Talk to sales',          // card heading, null for none
    placement: 'below',              // 'above' (default) or 'below' the actions
    agentName: 'Acme Sales',
    agentAvatar: '/sales.png',
    subtitle: 'Mon–Fri, 9am–6pm',
    accentColor: '#4F46E5',          // agent waveform + avatar; defaults to theme.primaryColor
    startLabel: 'Call now',
    consent: {                       // Start call stays disabled until ticked
      label: 'I agree to the call Terms & Conditions',
      url: '/terms',                 // optional, opens in a new tab
    },
  },
}}
```

Set `voiceCall: false` to keep the plugin but hide the card. `consent` works the same on
`<VoiceCallCard />`.

`<VoiceOrb active primaryColor="#2792dc" size={72} />` is a dependency-free pulsing orb for your
own call screens; it holds still for visitors who prefer reduced motion.

## Starting a call from anywhere

**Quick reply** whose value matches `triggerValue` (default `'__voice_call__'`):

```ts
quickReplies: [{ label: '📞 Call us', value: '__voice_call__' }]
```

**Home-screen action row**: the plugin exposes its controller as `voiceCall`:

```tsx
const voice = voiceCallPlugin({ publicKey: 'pk_live_…' });

<ChatBot
  plugins={[voice]}
  homeScreen={{
    actions: [{ id: 'call', label: 'Call us', icon: <PhoneIcon />, onSelect: () => voice.voiceCall.start() }],
  }}
/>;
```

**Events** from your own header or composer button:

```tsx
import { useChatContext, VoiceCallEvent } from '@enjoys/react-chatbot-plugin';

const { pluginManager } = useChatContext();
pluginManager?.emitEvent(VoiceCallEvent.Call);   // 'voice:call'
pluginManager?.emitEvent(VoiceCallEvent.Hangup); // 'voice:hangup'
```

The plugin emits `voice:state` (with the new status) and `voice:error` back on the same bus.

## Building your own call UI

`createVoiceCall()` has no UI and works outside React too. Pass it to the plugin
so the chat logs still work, then render it however you like, either with
`<VoiceCallCard />` anywhere on the page or with your own component:

```tsx
import { useSyncExternalStore } from 'react';
import { createVoiceCall, voiceCallPlugin, VoiceCallStatus } from '@enjoys/react-chatbot-plugin';

const call = createVoiceCall({ publicKey: 'pk_live_…', apiBase: 'https://voice.yourdomain.com' });
const plugins = [voiceCallPlugin({ controller: call })];

function CallBar() {
  const { status, muted, connectedAt } = useSyncExternalStore(call.subscribe, call.getSnapshot);
  if (status !== VoiceCallStatus.InCall) return <button onClick={call.start}>Call</button>;
  return (
    <>
      <Timer since={connectedAt!} />
      <button onClick={call.toggleMute}>{muted ? 'Unmute' : 'Mute'}</button>
      <button onClick={() => call.sendDtmf('1')}>1</button>
      <button onClick={call.hangup}>End</button>
    </>
  );
}
```

### Controller API

| Member | Description |
|--------|-------------|
| `start()` | Place a call. No-op while one is live |
| `hangup()` | End the call |
| `toggleMute()` / `setMuted(b)` | Mute the visitor's microphone on the call |
| `sendDtmf(tone)` | Send a keypad tone (`0`–`9`, `*`, `#`) while connected |
| `subscribe(fn)` / `getSnapshot()` | Observable state, ready for `useSyncExternalStore` |
| `getLocalStream()` | The visitor's mic as sent, for a visualiser |
| `getRemoteStream()` | The agent / IVR audio, for a visualiser |
| `destroy()` | Tear down the widget; the next `start()` creates it again |

### Snapshot

| Field | Type | Description |
|-------|------|-------------|
| `status` | `VoiceCallStatus` | `idle`, `connecting`, `ringing`, `in-call`, `ended`, `error` |
| `muted` | `boolean` | Mic muted |
| `connectedAt` | `number \| null` | Epoch ms the call was answered |
| `endedAt` | `number \| null` | Epoch ms the last call ended |
| `digits` | `string` | DTMF tones sent this call |
| `error` | `Error \| null` | Why the last call failed |

`isCallLive(status)` is `true` while connecting, ringing or in a call.

## Options

`createVoiceCall()` and `voiceCallPlugin()` take the same call options; the plugin adds three of its own.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `publicKey` | `string` | demo key | Publishable key (`pk_…`) bound to your origins |
| `apiBase` | `string` | demo API | Voice API **origin** |
| `title` | `string` | — | Forwarded to the widget |
| `accentColor` | `string` | — | Forwarded to the widget |
| `settleMs` | `number` | `2500` | How long *ended* / *failed* stays before returning to idle |
| `onState` | `(state) => void` | — | Raw widget state changes |
| `onError` | `(error) => void` | — | Call errors |
| `controller` | `VoiceCallController` | — | *Plugin only.* Share an existing call |
| `triggerValue` | `string` | `'__voice_call__'` | *Plugin only.* Quick-reply value that starts a call |
| `announce` | `boolean` | `true` | *Plugin only.* Post each stage as a chat message |

## Notes

- **Browser support:** waveforms use the Web Audio API and `<canvas>`, which every current browser supports.
  The mic prompt appears when the first call starts.
- **Security:** the publishable key is safe to ship. It only works from origins you allow,
  and each call gets a short-lived token from the voice API.
- **Demo:** open the **Voice Call** or **Home Screen** demo at
  [react-chatbot-plugin.vercel.app](https://react-chatbot-plugin.vercel.app).
