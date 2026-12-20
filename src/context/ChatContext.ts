import { createContext, useContext } from 'react';
import type { ChatMessage, ChatBotProps } from '../types';
import type { PluginManager } from '../core/PluginManager';
import type { AgentInfo } from '../types/liveAgent';

export interface ChatState {
  isOpen: boolean;
  messages: ChatMessage[];
  isTyping: boolean;
  showWelcome: boolean;
  currentStepId: string | null;
  collectedData: Record<string, unknown>;
  isLoggedIn: boolean;
  isLiveAgent: boolean;
  agentInfo: AgentInfo | null;
}

/** A const object, not a TS `enum`, so `dispatch({ type: 'ADD_MESSAGE' })` in consumer code still compiles. */
export const ChatActionType = {
  ToggleOpen: 'TOGGLE_OPEN',
  SetOpen: 'SET_OPEN',
  AddMessage: 'ADD_MESSAGE',
  AddMessages: 'ADD_MESSAGES',
  SetTyping: 'SET_TYPING',
  DismissWelcome: 'DISMISS_WELCOME',
  SetStep: 'SET_STEP',
  SetData: 'SET_DATA',
  SetLoggedIn: 'SET_LOGGED_IN',
  ClearQuickReplies: 'CLEAR_QUICK_REPLIES',
  ResetChat: 'RESET_CHAT',
  UpdateMessage: 'UPDATE_MESSAGE',
  SetLiveAgent: 'SET_LIVE_AGENT',
  SetAgentInfo: 'SET_AGENT_INFO',
  LoadMessages: 'LOAD_MESSAGES',
} as const;

export type ChatActionType = (typeof ChatActionType)[keyof typeof ChatActionType];

export type ChatAction =
  | { type: typeof ChatActionType.ToggleOpen }
  | { type: typeof ChatActionType.SetOpen; payload: boolean }
  | { type: typeof ChatActionType.AddMessage; payload: ChatMessage }
  | { type: typeof ChatActionType.AddMessages; payload: ChatMessage[] }
  | { type: typeof ChatActionType.SetTyping; payload: boolean }
  | { type: typeof ChatActionType.DismissWelcome }
  | { type: typeof ChatActionType.SetStep; payload: string | null }
  | { type: typeof ChatActionType.SetData; payload: Record<string, unknown> }
  | { type: typeof ChatActionType.SetLoggedIn; payload: boolean }
  | { type: typeof ChatActionType.ClearQuickReplies }
  | { type: typeof ChatActionType.ResetChat }
  | { type: typeof ChatActionType.UpdateMessage; payload: { id: string; updates: Partial<ChatMessage> } }
  | { type: typeof ChatActionType.SetLiveAgent; payload: boolean }
  | { type: typeof ChatActionType.SetAgentInfo; payload: AgentInfo | null }
  | { type: typeof ChatActionType.LoadMessages; payload: ChatMessage[] };

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case ChatActionType.ToggleOpen:
      return { ...state, isOpen: !state.isOpen };
    case ChatActionType.SetOpen:
      return state.isOpen === action.payload ? state : { ...state, isOpen: action.payload };
    case ChatActionType.AddMessage:
      return { ...state, messages: [...state.messages, action.payload] };
    case ChatActionType.AddMessages:
      return { ...state, messages: [...state.messages, ...action.payload] };
    case ChatActionType.SetTyping:
      return state.isTyping === action.payload ? state : { ...state, isTyping: action.payload };
    case ChatActionType.DismissWelcome:
      return { ...state, showWelcome: false };
    case ChatActionType.SetStep:
      return state.currentStepId === action.payload ? state : { ...state, currentStepId: action.payload };
    case ChatActionType.SetData:
      return { ...state, collectedData: { ...state.collectedData, ...action.payload } };
    case ChatActionType.SetLoggedIn:
      return { ...state, isLoggedIn: action.payload };
    case ChatActionType.ClearQuickReplies: {
      // Only clear quick replies from the last message that has them
      let lastIdx = -1;
      for (let i = state.messages.length - 1; i >= 0; i--) {
        if (state.messages[i].quickReplies) { lastIdx = i; break; }
      }
      if (lastIdx === -1) return state;
      const updated = [...state.messages];
      updated[lastIdx] = { ...updated[lastIdx], quickReplies: undefined };
      return { ...state, messages: updated };
    }
    case ChatActionType.ResetChat:
      return {
        ...state,
        messages: [],
        isTyping: false,
        currentStepId: null,
        collectedData: {},
      };
    case ChatActionType.UpdateMessage:
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.id === action.payload.id ? { ...m, ...action.payload.updates } : m,
        ),
      };
    case ChatActionType.SetLiveAgent:
      return state.isLiveAgent === action.payload ? state : { ...state, isLiveAgent: action.payload };
    case ChatActionType.SetAgentInfo:
      return { ...state, agentInfo: action.payload };
    case ChatActionType.LoadMessages:
      return {
        ...state,
        messages: action.payload,
        isTyping: false,
        currentStepId: null,
        collectedData: {},
      };
    default:
      return state;
  }
}

export const initialState = (props: ChatBotProps): ChatState => ({
  isOpen: props.defaultOpen ?? false,
  messages: props.initialMessages ?? [],
  isTyping: false,
  // Home takes precedence over welcomeScreen; either one means the widget
  // opens on a first screen rather than straight into the conversation.
  showWelcome:
    (props.homeScreen?.enabled !== false && !!props.homeScreen)
    || !!props.customizeChat?.homeScreen?.component
    || !!props.customizeChat?.welcomeScreen?.content,
  currentStepId: null,
  collectedData: {},
  isLoggedIn: !props.loginForm,
  isLiveAgent: false,
  agentInfo: null,
});

interface ChatContextValue {
  state: ChatState;
  dispatch: React.Dispatch<ChatAction>;
  props: ChatBotProps;
  pluginManager?: PluginManager | null;
  pluginManagerRef?: React.MutableRefObject<PluginManager | null>;
}

export const ChatContext = createContext<ChatContextValue | null>(null);

export function useChatContext(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChatContext must be used within ChatProvider');
  return ctx;
}

type ChatConfigValue = Omit<ChatContextValue, 'state'>;

export const ChatConfigContext = createContext<ChatConfigValue | null>(null);

export function useChatConfig(): ChatConfigValue {
  const ctx = useContext(ChatConfigContext);
  if (!ctx) throw new Error('useChatConfig must be used within ChatProvider');
  return ctx;
}
