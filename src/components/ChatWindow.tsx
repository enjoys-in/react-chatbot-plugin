import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import type { ChatStyles } from '../styles/theme';
import { ChatHeader } from './ChatHeader';
import { WelcomeScreen } from './WelcomeScreen';
import { HomeScreen } from './HomeScreen';
import { LoginScreen } from './LoginScreen';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { Branding } from './Branding';
import { BottomNav } from './BottomNav';
import { ConversationList } from './ConversationList';
import { PageView } from './PageView';
import { useChat } from '../hooks/useChat';
import { useConversations } from '../hooks/useConversations';
import { ChatActionType, useChatContext } from '../context/ChatContext';
import { motion, resolveTheme } from '../styles/theme';
import { uid } from '../utils/helpers';
import { getVoiceCall } from '../plugins/voiceCallPlugin';
import { HomeScreenVariant, type HomeScreenContext } from '../types/home';
import type { ChatPage } from '../types/page';
import { MAX_NAV_TABS } from '../types/navigation';
import { ConversationView } from '../types/conversation';
import { ChatLayout } from '../types/config';

const DEFAULT_HEADER_CONFIG = { title: 'Chat with us' };
const DEFAULT_LIST_TITLE = 'Messages';
const MESSAGES_TAB = 'messages';

const SlideDirection = {
  Forward: 'forward',
  Back: 'back',
} as const;

type SlideDirection = (typeof SlideDirection)[keyof typeof SlideDirection];

const SLIDE_KEYFRAMES: Record<SlideDirection, string> = {
  [SlideDirection.Forward]: 'cb-slide-in-right',
  [SlideDirection.Back]: 'cb-slide-in-left',
};

interface ChatWindowProps {
  styles: ChatStyles;
  position: 'bottom-right' | 'bottom-left';
  zIndex?: number;
  hidden?: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ styles, position, zIndex, hidden }) => {
  const { props, dispatch, pluginManagerRef } = useChatContext();
  const theme = useMemo(() => resolveTheme(props.theme), [props.theme]);
  const isDark = theme.mode === 'dark';
  const {
    state,
    sendMessage,
    handleQuickReply,
    handleFormSubmit,
    handleLogin,
    toggleChat,
    dismissWelcome,
    restartSession,
    handleComponentComplete,
    processFlowStep,
    sendTyping,
    toAttachments,
    replaceMessages,
    startNewSession,
  } = useChat();

  const posStyle: CSSProperties =
    props.layout === ChatLayout.SidePanel
      ? {}
      : position === 'bottom-left'
        ? { bottom: '80px', left: '20px' }
        : { bottom: '80px', right: '20px' };

  const handleSendWithFiles = useCallback(
    (text: string, files?: File[]) => {
      if (files && files.length > 0) {
        const attachments = toAttachments(files);
        if (text) {
          sendMessage(text, { attachments });
        } else {
          dispatch({
            type: ChatActionType.AddMessage,
            payload: {
              id: uid(),
              sender: 'user',
              timestamp: Date.now(),
              attachments,
            },
          });
        }
        props.callbacks?.onFileUpload?.(files);
      } else if (text) {
        sendMessage(text);
      }
    },
    [sendMessage, dispatch, toAttachments, props.callbacks],
  );

  // Resolve configs from customizeChat slots
  const headerCfg = props.customizeChat?.header?.config ?? DEFAULT_HEADER_CONFIG;
  const brandingCfg = props.customizeChat?.branding?.config;
  const welcomeContent = props.customizeChat?.welcomeScreen?.content;

  // Home is shown in place of the welcome screen when configured.
  const homeCfg = props.homeScreen;
  const homeSlot = props.customizeChat?.homeScreen?.component;
  const homeEnabled = (homeCfg?.enabled !== false && !!homeCfg) || !!homeSlot;
  const voiceCall = useMemo(() => getVoiceCall(props.plugins), [props.plugins]);
  // The hero home draws its own logo and close button, so it replaces the header.
  const heroHome = !homeSlot && homeCfg?.variant === HomeScreenVariant.Hero;

  // A page pushed over the widget (iframe or custom content). Keyed so every
  // open remounts it and restarts the progress bar.
  const [page, setPage] = useState<{ key: number; page: ChatPage } | null>(null);
  const openPage = useCallback((next: ChatPage | string) => {
    setPage((prev) => ({ key: (prev?.key ?? 0) + 1, page: typeof next === 'string' ? { url: next } : next }));
  }, []);
  const closePage = useCallback(() => setPage(null), []);
  useEffect(() => {
    if (!state.isOpen) setPage(null);
  }, [state.isOpen]);

  // Bottom-navigation shell (Home / Messages / custom tabs).
  const nav = props.navigation;
  const navTabs = useMemo(() => (nav?.tabs ?? []).slice(0, MAX_NAV_TABS), [nav?.tabs]);
  const navEnabled = !!nav && nav.enabled !== false && navTabs.length > 0;
  const firstNonMsgTab = navTabs.find((t) => t.id !== 'messages')?.id ?? 'home';
  const defaultTab = navTabs.some((t) => t.id === nav?.defaultTab) ? nav?.defaultTab : undefined;
  const [activeTab, setActiveTab] = useState<string>(defaultTab ?? navTabs[0]?.id ?? 'home');
  // The tab to return to when leaving a conversation (the last non-Messages tab).
  const [lastHomeTab, setLastHomeTab] = useState<string>(
    defaultTab && defaultTab !== MESSAGES_TAB ? defaultTab : firstNonMsgTab,
  );

  const convCfg = props.conversations;
  const [convView, setConvView] = useState<ConversationView>(
    convCfg?.startOnList === false ? ConversationView.Thread : ConversationView.List,
  );
  // Null until the visitor navigates, so the first screen doesn't slide in.
  const [slide, setSlide] = useState<SlideDirection | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const welcomeBlocking = state.showWelcome && (homeEnabled || !!welcomeContent);
  const loginBlocking = !state.isLoggedIn && !!props.loginForm;
  const convEnabled = !!convCfg && convCfg.enabled !== false;
  const threadOnScreen =
    state.isOpen
    && !loginBlocking
    && (!convEnabled || convView === ConversationView.Thread)
    && (navEnabled ? activeTab === MESSAGES_TAB : !welcomeBlocking);

  const emitPluginEvent = useCallback(
    (type: string, payload?: unknown) => pluginManagerRef?.current?.emitEvent(type, payload),
    [pluginManagerRef],
  );
  const conv = useConversations({
    config: convCfg,
    messages: state.messages,
    viewing: threadOnScreen,
    replaceMessages,
    startNewSession,
    emit: emitPluginEvent,
  });

  const showThread = useCallback(() => {
    setSlide(SlideDirection.Forward);
    setConvView(ConversationView.Thread);
    setSearchQuery('');
  }, []);

  const showList = useCallback(() => {
    setSlide(SlideDirection.Back);
    setConvView(ConversationView.List);
    setSearchQuery('');
  }, []);

  const selectConversation = useCallback((id: string) => {
    dismissWelcome();
    void conv.open(id);
    showThread();
  }, [conv, dismissWelcome, showThread]);

  const createConversation = useCallback(() => {
    dismissWelcome();
    void conv.create();
    showThread();
  }, [conv, dismissWelcome, showThread]);

  const changeTab = useCallback(
    (id: string) => {
      if (id === MESSAGES_TAB) {
        dismissWelcome();
        if (convEnabled) {
          setSlide(null);
          setConvView(ConversationView.List);
        }
      } else {
        setLastHomeTab(id);
      }
      setActiveTab(id);
      nav?.onTabChange?.(id);
    },
    [nav, dismissWelcome, convEnabled],
  );

  const goToConversation = useCallback(() => {
    dismissWelcome();
    if (convEnabled) {
      setSlide(null);
      setConvView(ConversationView.Thread);
    }
    if (navEnabled) setActiveTab(MESSAGES_TAB);
  }, [dismissWelcome, navEnabled, convEnabled]);

  const openConversations = useCallback(() => {
    dismissWelcome();
    setSlide(null);
    setConvView(ConversationView.List);
    if (navEnabled) setActiveTab(MESSAGES_TAB);
  }, [dismissWelcome, navEnabled]);

  const homeCtx: HomeScreenContext = useMemo(
    () => ({
      openChat: goToConversation,
      ...(convEnabled ? { openConversations } : {}),
      sendMessage: (text: string) => {
        goToConversation();
        sendMessage(text);
      },
      goToStep: (stepId: string) => {
        goToConversation();
        void processFlowStep(stepId);
      },
      data: state.collectedData,
      close: toggleChat,
      openPage,
    }),
    [goToConversation, convEnabled, openConversations, sendMessage, processFlowStep, state.collectedData, toggleChat, openPage],
  );

  // Landing straight on the Messages tab should start the flow.
  useEffect(() => {
    if (navEnabled && activeTab === MESSAGES_TAB && state.showWelcome) dismissWelcome();
  }, [navEnabled, activeTab, state.showWelcome, dismissWelcome]);

  const backToHome = useCallback(() => changeTab(lastHomeTab), [changeTab, lastHomeTab]);

  // Render context handed to function-form header/input slots
  const renderCtx = useMemo(
    () => ({
      currentStepId: state.currentStepId,
      isOpen: state.isOpen,
      messages: state.messages,
      collectedData: state.collectedData,
      toggleChat,
      restartSession,
      sendMessage,
      ...(convEnabled
        ? { conversationId: conv.activeId, openConversationList: showList, conversationView: convView }
        : {}),
    }),
    [
      state.currentStepId,
      state.isOpen,
      state.messages,
      state.collectedData,
      toggleChat,
      restartSession,
      sendMessage,
      convEnabled,
      conv.activeId,
      showList,
      convView,
    ],
  );

  // Default header element
  const defaultHeader = (
    <ChatHeader
      config={headerCfg}
      styles={styles}
      onClose={toggleChat}
      onRestart={restartSession}
      logo={brandingCfg?.logo}
      logoWidth={brandingCfg?.logoWidth}
      onSearchChange={setSearchQuery}
    />
  );

  // Default input element
  const defaultInput = (
    <ChatInput
      onSend={handleSendWithFiles}
      placeholder={props.inputPlaceholder}
      primaryColor={theme.primaryColor}
      isDark={isDark}
      enableEmoji={props.enableEmoji}
      fileUpload={props.fileUpload}
      onFileUpload={props.callbacks?.onFileUpload}
      onTyping={state.isLiveAgent ? sendTyping : undefined}
    />
  );

  // Resolve header/input slots — supports a ready element or a render function
  const headerSlot = props.customizeChat?.header?.component;
  const headerEl =
    typeof headerSlot === 'function'
      ? headerSlot({
          config: headerCfg,
          styles,
          onClose: toggleChat,
          onRestart: restartSession,
          logo: brandingCfg?.logo,
          logoWidth: brandingCfg?.logoWidth,
          ctx: renderCtx,
        })
      : (headerSlot ?? defaultHeader);

  const inputSlot = props.customizeChat?.input?.component;
  const inputEl =
    typeof inputSlot === 'function'
      ? inputSlot({
          onSend: handleSendWithFiles,
          placeholder: props.inputPlaceholder,
          primaryColor: theme.primaryColor,
          isDark,
          enableEmoji: props.enableEmoji,
          fileUpload: props.fileUpload,
          onFileUpload: props.callbacks?.onFileUpload,
          ctx: renderCtx,
        })
      : (inputSlot ?? defaultInput);

  const customHeader = props.customizeChat?.header?.component;
  const threadHeaderEl = customHeader
    ? headerEl
    : <ChatHeader
        key="cb-thread-header"
        config={headerCfg}
        styles={styles}
        onClose={toggleChat}
        onRestart={restartSession}
        logo={brandingCfg?.logo}
        logoWidth={brandingCfg?.logoWidth}
        onSearchChange={setSearchQuery}
        onBack={convEnabled ? showList : navEnabled ? backToHome : undefined}
      />;
  const listHeaderEl = customHeader
    ? headerEl
    : <ChatHeader
        key="cb-list-header"
        config={{ ...headerCfg, title: convCfg?.title ?? DEFAULT_LIST_TITLE, subtitle: undefined, avatar: undefined, showRestart: false }}
        styles={styles}
        onClose={toggleChat}
        logo={brandingCfg?.logo}
        logoWidth={brandingCfg?.logoWidth}
        onSearchChange={setSearchQuery}
      />;

  const { component: CustomList, ...listSlotProps } = props.customizeChat?.conversationList ?? {};
  const List = CustomList ?? ConversationList;
  const listEl = (
    <List
      newLabel={convCfg?.newLabel}
      emptyText={convCfg?.emptyText}
      previewPlaceholder={convCfg?.previewPlaceholder}
      formatDate={convCfg?.formatDate}
      renderItem={props.customizeChat?.conversationItem?.component}
      {...listSlotProps}
      conversations={conv.conversations}
      activeId={conv.activeId}
      onSelect={selectConversation}
      onCreate={convCfg?.allowCreate === false ? undefined : createConversation}
      onDelete={convCfg?.allowDelete ? conv.remove : undefined}
      searchQuery={searchQuery}
      primaryColor={theme.primaryColor}
    />
  );

  const messageListEl = (
    <MessageList
      messages={state.messages}
      isTyping={state.isTyping}
      styles={styles}
      primaryColor={theme.primaryColor}
      onQuickReply={handleQuickReply}
      onFormSubmit={handleFormSubmit}
      components={props.components}
      onComponentComplete={handleComponentComplete}
      collectedData={state.collectedData}
      currentStepId={state.currentStepId}
      renderFormField={props.renderFormField}
      customizeChat={props.customizeChat}
      searchQuery={searchQuery}
    />
  );

  const onList = convEnabled && convView === ConversationView.List;
  // Keyed by view so each switch remounts and replays the slide.
  const conversationScreen = (
    <div
      key={convView}
      data-cb-animate=""
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        ...(slide ? { animation: `${SLIDE_KEYFRAMES[slide]} ${motion.panel}` } : {}),
      }}
    >
      {onList ? listEl : <>{messageListEl}<div style={styles.inputArea}>{inputEl}</div></>}
    </div>
  );

  if (hidden) {
    // Keep component mounted (hooks alive) but invisible
    return <div style={{ display: 'none' }} />;
  }

  const windowStyle: CSSProperties = {
    ...styles.window,
    ...posStyle,
    ...(zIndex != null ? { zIndex } : {}),
  };

  if (page) {
    return (
      <div style={windowStyle}>
        <PageView
          key={page.key}
          page={page.page}
          theme={theme}
          headerStyle={styles.header}
          closeIcon={props.icons?.close}
          onBack={closePage}
          onClose={toggleChat}
        />
      </div>
    );
  }

  // ─── Multi-screen shell (bottom navigation) ────────────────────
  if (navEnabled) {
    const activeDef = navTabs.find((t) => t.id === activeTab) ?? navTabs[0];
    const isMessages = activeTab === MESSAGES_TAB;
    const isHome = activeTab === 'home';
    // The tab bar is hidden inside a conversation; a header back button returns instead.
    const showNav = !isMessages || onList;
    const navHeaderEl = !isMessages
      ? (isHome && heroHome && !loginBlocking ? null : headerEl)
      : onList ? listHeaderEl : threadHeaderEl;

    let tabContent: React.ReactNode;
    if (loginBlocking) {
      tabContent =
        props.customizeChat?.loginScreen?.component
        ?? <LoginScreen
            config={props.loginForm!}
            onLogin={handleLogin}
            primaryColor={theme.primaryColor}
            renderFormField={props.renderFormField}
          />;
    } else if (isMessages) {
      tabContent = convEnabled ? conversationScreen : messageListEl;
    } else if (isHome) {
      tabContent = homeSlot
        ? (typeof homeSlot === 'function'
            ? React.createElement(
                homeSlot as React.ComponentType<{ config: typeof homeCfg; ctx: HomeScreenContext }>,
                { config: homeCfg, ctx: homeCtx },
              )
            : homeSlot)
        : <HomeScreen
            config={homeCfg ?? {}}
            ctx={homeCtx}
            theme={theme}
            onAction={props.callbacks?.onHomeAction}
            voiceCall={voiceCall}
          />;
    } else if (activeDef?.component) {
      tabContent = typeof activeDef.component === 'function'
        ? React.createElement(activeDef.component as React.ComponentType<HomeScreenContext>, homeCtx)
        : <div className="cb-scrollbar" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>{activeDef.component}</div>;
    } else {
      tabContent = <div style={{ flex: 1 }} />;
    }

    return (
      <div style={windowStyle}>
        {navHeaderEl}
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {tabContent}
        </div>
        {isMessages && !loginBlocking && !convEnabled && <div style={styles.inputArea}>{inputEl}</div>}
        {showNav && <BottomNav tabs={navTabs} activeId={activeTab} onChange={changeTab} theme={theme} config={nav} />}
        {/* Branding is a persistent footer under the nav bar, not inside the thread */}
        {brandingCfg && (
          props.customizeChat?.branding?.component
            ?? <Branding config={brandingCfg} primaryColor={theme.primaryColor} />
        )}
      </div>
    );
  }

  return (
    <div style={windowStyle}>
      {/* Header */}
      {state.showWelcome && homeEnabled && heroHome
        ? null
        : convEnabled && !welcomeBlocking && !loginBlocking ? (onList ? listHeaderEl : threadHeaderEl) : headerEl}

      {/* Welcome Screen */}
      {/* Home Screen — takes precedence over the welcome screen */}
      {state.showWelcome && homeEnabled ? (
        typeof homeSlot === 'function'
          // Rendered via createElement, never called directly — a function
          // component invoked as a plain function breaks the hooks contract.
          ? React.createElement(
              homeSlot as React.ComponentType<{
                config: typeof homeCfg;
                ctx: HomeScreenContext;
              }>,
              { config: homeCfg, ctx: homeCtx },
            )
          : homeSlot
            ?? <HomeScreen
                config={homeCfg ?? {}}
                ctx={homeCtx}
                theme={theme}
                onAction={props.callbacks?.onHomeAction}
                voiceCall={voiceCall}
              />
      ) : /* Welcome Screen */
      state.showWelcome && welcomeContent ? (
        props.customizeChat?.welcomeScreen?.component
          ?? <WelcomeScreen
              content={welcomeContent}
              onDismiss={dismissWelcome}
              primaryColor={theme.primaryColor}
            />
      ) : /* Login Screen */
      !state.isLoggedIn && props.loginForm ? (
        props.customizeChat?.loginScreen?.component
          ?? <LoginScreen
              config={props.loginForm}
              onLogin={handleLogin}
              primaryColor={theme.primaryColor}
              renderFormField={props.renderFormField}
            />
      ) : (
        /* Chat Area */
        <>
          {convEnabled ? conversationScreen : (
            <>
              {messageListEl}
              <div style={styles.inputArea}>
                {inputEl}
              </div>
            </>
          )}
          {brandingCfg && (
            props.customizeChat?.branding?.component
              ?? <Branding config={brandingCfg} primaryColor={theme.primaryColor} />
          )}
        </>
      )}
    </div>
  );
};
