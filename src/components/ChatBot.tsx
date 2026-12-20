import React, { useReducer, useEffect, useLayoutEffect, useRef, useCallback, useState, useMemo } from 'react';
import type { ChatBotProps, StepComponentProps } from '../types';
import { ChatContext, ChatConfigContext, ChatActionType, chatReducer, initialState } from '../context/ChatContext';
import { resolveTheme, buildStyles, buildCSSVariables, motion } from '../styles/theme';
import { Launcher } from './Launcher';
import { LauncherNotification } from './LauncherNotification';
import { ChatWindow } from './ChatWindow';
import { PluginManager } from '../core/PluginManager';
import { useColorScheme } from '../hooks/useColorScheme';
import { uid } from '../utils/helpers';
import { ChatLayout } from '../types/config';

const GLOBAL_STYLES = `
/* No webfont: the Messenger uses the platform UI face, which is already
   loaded, renders at the right optical weight, and costs no round-trip. */

/* Panel travel — easeOutQuint. Fast start, long settle, never a bounce. */
@keyframes cb-window-enter {
  0%   { opacity: 0; transform: translateY(20px) scale(0.98); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes cb-window-exit {
  0%   { opacity: 1; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(12px) scale(0.98); }
}

/* A message or pill arriving. */
@keyframes cb-fade-in {
  0%   { opacity: 0; transform: translateY(8px); }
  100% { opacity: 1; transform: translateY(0); }
}

@keyframes cb-slide-up {
  0%   { opacity: 0; transform: translateY(10px); }
  100% { opacity: 1; transform: translateY(0); }
}

/* Three dots, each a beat behind the last. */
@keyframes cb-typing-bounce {
  0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
  30%           { opacity: 1;   transform: translateY(-3px); }
}

/* Launcher notification: slides up from behind the launcher. */
@keyframes cb-notif-in {
  0%   { opacity: 0; transform: translateY(16px) scale(0.96); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes cb-call-ring {
  0%   { box-shadow: 0 0 0 0 color-mix(in srgb, var(--cb-call-ring, #1FAD66) 45%, transparent); }
  100% { box-shadow: 0 0 0 14px transparent; }
}

/* Conversation list ⇄ thread: the thread pushes in from the right, the list returns from the left. */
@keyframes cb-slide-in-right {
  0%   { transform: translateX(100%); }
  100% { transform: translateX(0); }
}

@keyframes cb-slide-in-left {
  0%   { opacity: 0; transform: translateX(-30%); }
  100% { opacity: 1; transform: translateX(0); }
}

/* Side-panel layout: the drawer travels in from its edge. */
@keyframes cb-drawer-in-right  { 0% { transform: translateX(100%); }  100% { transform: translateX(0); } }
@keyframes cb-drawer-out-right { 0% { transform: translateX(0); }     100% { transform: translateX(100%); } }
@keyframes cb-drawer-in-left   { 0% { transform: translateX(-100%); } 100% { transform: translateX(0); } }
@keyframes cb-drawer-out-left  { 0% { transform: translateX(0); }     100% { transform: translateX(-100%); } }

@keyframes cb-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(223, 32, 32, 0.4); }
  50%      { box-shadow: 0 0 0 6px rgba(223, 32, 32, 0); }
}

.cb-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: var(--cb-scrollbar, rgba(9,14,21,0.18)) transparent;
}
.cb-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
.cb-scrollbar::-webkit-scrollbar-track { background: transparent; }
.cb-scrollbar::-webkit-scrollbar-thumb {
  background: var(--cb-scrollbar, rgba(9, 14, 21, 0.18));
  border-radius: 10px;
}
.cb-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--cb-scrollbar-hover, rgba(9, 14, 21, 0.30)); }

/* The launcher mark crossfades and turns rather than hard-swapping. */
.cb-launcher-icon {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s ease, transform 0.32s cubic-bezier(0.23, 1, 0.32, 1);
}
.cb-launcher-icon[data-state="hidden"] { opacity: 0; transform: rotate(-90deg) scale(0.6); }
.cb-launcher-icon[data-state="shown"]  { opacity: 1; transform: rotate(0deg) scale(1); }

/* Keep the state change, drop the travel. */
@media (prefers-reduced-motion: reduce) {
  [data-cb-animate],
  [data-cb-animate] * { animation-duration: 0.01ms !important; }
  .cb-launcher-icon { transition-duration: 0.01ms !important; }
}
`;

/** Exit animation length. Must match `motion.panel` (0.32s) — the window stays
 *  mounted this long after closing so the animation can play. */
const CLOSE_MS = 320;

// useLayoutEffect warns during SSR; fall back to useEffect on the server.
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function ChatBot<
  TC extends Record<string, React.ComponentType<StepComponentProps>> = Record<string, React.ComponentType<StepComponentProps>>,
>(props: ChatBotProps<TC>) {
  // Internally the generic component-key typing isn't needed; treat props as the base shape.
  const baseProps = props as unknown as ChatBotProps;
  const [state, dispatch] = useReducer(chatReducer, baseProps, initialState);

  // With mode:'auto' this follows the OS setting and updates live. Pinning the
  // resolved mode here means every child resolves the same way this render.
  const colorMode = useColorScheme(props.theme?.mode);
  const theme = useMemo(
    () => resolveTheme(props.theme?.mode === 'auto' ? { ...props.theme, mode: colorMode } : props.theme),
    [props.theme, colorMode],
  );
  const baseStyles = useMemo(() => buildStyles(theme, props.style), [theme, props.style]);
  const cssVars = useMemo(() => buildCSSVariables(theme), [theme]);
  const position = props.position ?? 'bottom-right';
  const showLauncher = props.showLauncher !== false;
  const pluginManagerRef = useRef<PluginManager | null>(null);
  const [pluginManager, setPluginManager] = useState<PluginManager | null>(null);

  // Use refs so plugin context always reads fresh state
  const stateRef = useRef(state);
  stateRef.current = state;
  const pluginsRef = useRef(props.plugins);
  pluginsRef.current = props.plugins;

  const pluginKey = props.plugins?.map((p) => p.name).join('|') ?? '';

  // Initialize plugins — a layout effect, so the manager exists before the flow auto-starts
  useIsomorphicLayoutEffect(() => {
    const plugins = pluginsRef.current;
    if (plugins && plugins.length > 0) {
      const pm = new PluginManager();
      pm.register(plugins);
      pm.setContext({
        sendMessage: (text) => {
          dispatch({
            type: ChatActionType.AddMessage,
            payload: { id: uid(), sender: 'user', text, timestamp: Date.now() },
          });
        },
        addBotMessage: (text, extras) => {
          dispatch({
            type: ChatActionType.AddMessage,
            payload: { id: uid(), sender: 'bot', text, timestamp: Date.now(), ...extras },
          });
        },
        addMessage: (message) => {
          const id = message.id ?? uid();
          dispatch({ type: ChatActionType.AddMessage, payload: { timestamp: Date.now(), ...message, id } });
          return id;
        },
        updateMessage: (id, updates) => dispatch({ type: ChatActionType.UpdateMessage, payload: { id, updates } }),
        setTyping: (typing) => dispatch({ type: ChatActionType.SetTyping, payload: typing }),
        getCurrentStep: () => stateRef.current.currentStepId,
        isLiveAgent: () => stateRef.current.isLiveAgent,
        getMessages: () => stateRef.current.messages,
        getData: () => stateRef.current.collectedData,
        setData: (key, value) => dispatch({ type: ChatActionType.SetData, payload: { [key]: value } }),
      });
      void pm.init();
      pluginManagerRef.current = pm;
      setPluginManager(pm);

      return () => {
        void pm.destroy();
        if (pluginManagerRef.current === pm) pluginManagerRef.current = null;
        setPluginManager(null);
      };
    }
  }, [pluginKey]);

  // Unread badge: incoming messages that landed while the window was closed.
  const [unreadCount, setUnreadCount] = useState(0);
  const seenCountRef = useRef(state.messages.length);

  useEffect(() => {
    if (state.isOpen) {
      seenCountRef.current = state.messages.length;
      setUnreadCount(0);
      return;
    }
    if (seenCountRef.current > state.messages.length) {
      seenCountRef.current = state.messages.length;
    }
    const incoming = state.messages
      .slice(seenCountRef.current)
      .filter((m) => m.sender === 'bot' || m.sender === 'agent').length;
    if (incoming > 0) {
      seenCountRef.current = state.messages.length;
      setUnreadCount((c) => c + incoming);
    }
  }, [state.messages, state.isOpen]);

  // While closing, the window stays mounted for one beat so it can animate out.
  // This watches `isOpen` rather than the click, because the header's close
  // button toggles through useChat() and never reaches handleToggle.
  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasOpenRef = useRef(state.isOpen);

  useEffect(() => {
    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = state.isOpen;

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (state.isOpen) {
      setClosing(false);
      return;
    }
    if (wasOpen) {
      setClosing(true);
      closeTimerRef.current = setTimeout(() => setClosing(false), CLOSE_MS);
    }
  }, [state.isOpen]);

  useEffect(() => () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  const handleToggle = useCallback(() => {
    const willOpen = !state.isOpen;
    dispatch({ type: ChatActionType.ToggleOpen });
    pluginManagerRef.current?.emitEvent(willOpen ? 'open' : 'close');
    if (willOpen) props.callbacks?.onOpen?.();
    else props.callbacks?.onClose?.();
  }, [state.isOpen, props.callbacks]);

  // Proactive launcher notification — pops up above the launcher after a delay.
  const notifCfg = props.customizeChat?.launcherNotification?.config;
  const notifEnabled = showLauncher && !!notifCfg && notifCfg.enabled !== false;
  const [showNotif, setShowNotif] = useState(false);
  const [notifDismissed, setNotifDismissed] = useState(false);
  // Bumped on each hide so `showOnce: false` re-arms the delay timer.
  const [notifCycle, setNotifCycle] = useState(0);

  useEffect(() => {
    if (!notifEnabled || notifDismissed || state.isOpen) {
      setShowNotif(false);
      return;
    }
    const delay = notifCfg?.delay ?? 3000;
    const timer = setTimeout(() => setShowNotif(true), delay);
    return () => clearTimeout(timer);
  }, [notifEnabled, notifDismissed, state.isOpen, notifCfg?.delay, notifCycle]);

  useEffect(() => {
    if (showNotif) notifCfg?.onShow?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showNotif]);

  const hideNotif = useCallback(() => {
    setShowNotif(false);
    if (notifCfg?.showOnce !== false) setNotifDismissed(true);
    else setNotifCycle((c) => c + 1);
  }, [notifCfg?.showOnce]);

  const dismissNotif = useCallback(() => {
    hideNotif();
    notifCfg?.onDismiss?.();
  }, [hideNotif, notifCfg]);

  const notifDuration = notifCfg?.duration;
  useEffect(() => {
    if (!showNotif || !notifDuration || notifDuration <= 0) return;
    const timer = setTimeout(hideNotif, notifDuration);
    return () => clearTimeout(timer);
  }, [showNotif, notifDuration, hideNotif]);

  const openFromNotif = useCallback(() => {
    setShowNotif(false);
    setNotifDismissed(true);
    notifCfg?.onClick?.();
    if (!state.isOpen) handleToggle();
  }, [notifCfg, state.isOpen, handleToggle]);

  // Reverse the panel animation on the way out. Doing it here keeps the
  // exit purely presentational — ChatWindow needs no extra prop.
  const sidePanel = props.layout === ChatLayout.SidePanel;
  const styles = useMemo(() => {
    if (sidePanel) {
      const edge = position === 'bottom-left' ? 'left' : 'right';
      const keyframes = closing ? `cb-drawer-out-${edge}` : `cb-drawer-in-${edge}`;
      return {
        ...baseStyles,
        window: {
          ...baseStyles.window,
          top: 0,
          bottom: 0,
          ...(edge === 'left' ? { left: 0 } : { right: 0 }),
          height: '100dvh',
          maxHeight: '100dvh',
          maxWidth: '100vw',
          borderRadius: 0,
          animation: `${keyframes} ${motion.panel}${closing ? ' forwards' : ''}`,
          ...props.style?.window,
        },
      };
    }
    return closing
      ? {
          ...baseStyles,
          window: { ...baseStyles.window, animation: `cb-window-exit ${motion.panel} forwards` },
        }
      : baseStyles;
  }, [closing, baseStyles, sidePanel, position, props.style?.window]);

  // Children (ChatHeader, ChatInput, …) resolve the theme from context. Pin
  // just the mode so they can't read matchMedia independently and disagree.
  const contextProps = useMemo(
    () =>
      props.theme?.mode === 'auto'
        ? { ...props, theme: { ...props.theme, mode: colorMode } }
        : props,
    [props, colorMode],
  );

  const configValue = useMemo(
    () => ({
      dispatch,
      props: contextProps as unknown as ChatBotProps,
      pluginManager,
      pluginManagerRef,
    }),
    [contextProps, pluginManager],
  );
  const contextValue = useMemo(() => ({ ...configValue, state }), [configValue, state]);
  const rootStyle = useMemo(
    () => ({ ...styles.root, ...(cssVars as React.CSSProperties) }),
    [styles.root, cssVars],
  );

  // Headless mode — no UI rendered, only engine/plugins run
  if (props.headless) return null;

  return (
    <ChatContext.Provider value={contextValue}>
      <ChatConfigContext.Provider value={configValue}>
        <div style={rootStyle} className={props.className}>
          {/* Rendered with the widget, not injected into <head> once: frameworks that own <head> (Next.js with
              React 19) can drop foreign tags there, which left the launcher icons and animations unstyled. */}
          <style data-chatbot-styles="" dangerouslySetInnerHTML={{ __html: GLOBAL_STYLES }} />
          <ChatWindow styles={styles} position={position} zIndex={props.zIndex} hidden={!state.isOpen && !closing} />
          {notifEnabled && showNotif && !state.isOpen && (() => {
            const slot = props.customizeChat?.launcherNotification?.component;
            const slotProps = {
              config: notifCfg!,
              onClick: openFromNotif,
              onDismiss: dismissNotif,
              isDark: theme.mode === 'dark',
              primaryColor: theme.primaryColor,
              position,
            };
            if (typeof slot === 'function') return slot(slotProps);
            return slot ?? (
              <LauncherNotification {...slotProps} zIndex={props.zIndex} />
            );
          })()}
          {showLauncher && (
            props.customizeChat?.launcher?.component
              ?? <Launcher
                  onClick={handleToggle}
                  isOpen={state.isOpen}
                  position={position}
                  styles={styles}
                  icon={props.launcherIcon}
                  closeIcon={props.closeIcon}
                  zIndex={props.zIndex}
                  unreadCount={unreadCount}
                />
          )}
        </div>
      </ChatConfigContext.Provider>
    </ChatContext.Provider>
  );
}
