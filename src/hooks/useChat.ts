import { useCallback, useRef, useEffect, useMemo } from 'react';
import { ChatActionType, useChatContext } from '../context/ChatContext';
import { FlowEngine } from '../engine/FlowEngine';
import { uid, delay, filesFromValue, formatFieldValue } from '../utils/helpers';
import type { ChatMessage, MessageAttachment, FlowConfig } from '../types';
import type { FlowActionResult, ActionContext, KeywordRoute } from '../types/config';
import type { FlowStepInput, FlowMiddleware } from '../types/flow';
import { useLiveAgent } from './useLiveAgent';
import { parseCommand, resolveCommands } from '../core/commands';
import type { SlashCommandContext } from '../types/command';

/** Common greeting words for auto-detection */
const GREETING_PATTERNS = ['hi', 'hello', 'hey', 'howdy', 'hola', 'greetings', 'good morning', 'good afternoon', 'good evening', 'sup', 'yo', 'hii', 'hiii'];

/** Match user text against a single keyword route */
function matchesRoute(text: string, route: KeywordRoute): boolean {
  const compare = route.caseSensitive ? text : text.toLowerCase();
  for (const pattern of route.patterns) {
    const pat = route.caseSensitive ? pattern : pattern.toLowerCase();
    switch (route.matchType ?? 'contains') {
      case 'exact':
        if (compare === pat) return true;
        break;
      case 'startsWith':
        if (compare.startsWith(pat)) return true;
        break;
      case 'regex':
        try {
          if (new RegExp(pat, route.caseSensitive ? '' : 'i').test(text)) return true;
        } catch { /* invalid regex — skip */ }
        break;
      case 'contains':
      default:
        if (compare.includes(pat)) return true;
        break;
    }
  }
  return false;
}

/** Find the best matching keyword route (highest priority) */
function findKeywordMatch(text: string, keywords: KeywordRoute[]): KeywordRoute | undefined {
  const sorted = [...keywords].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  return sorted.find((r) => matchesRoute(text, r));
}

/** Run middleware pipeline — returns final message or null if blocked */
function runMiddleware(
  message: ChatMessage,
  data: Record<string, unknown>,
  middlewares: FlowMiddleware[],
): ChatMessage | null {
  let current = message;
  let blocked = false;
  for (const mw of middlewares) {
    let called = false;
    const result = mw(current, data, () => { called = true; });
    if (result) current = result;
    if (!called) { blocked = true; break; }
  }
  return blocked ? null : current;
}

/** Validate and transform user text for an input step */
function validateInput(text: string, input: FlowStepInput): { valid: boolean; value: string; error?: string } {
  let value = text;
  if (input.transform) {
    switch (input.transform) {
      case 'trim': value = value.trim(); break;
      case 'lowercase': value = value.toLowerCase(); break;
      case 'uppercase': value = value.toUpperCase(); break;
      case 'email': value = value.trim().toLowerCase(); break;
    }
  }
  if (input.validation) {
    const v = input.validation;
    if (v.required && !value.trim()) return { valid: false, value, error: v.message ?? 'This field is required.' };
    if (v.minLength && value.length < v.minLength) return { valid: false, value, error: v.message ?? `Must be at least ${v.minLength} characters.` };
    if (v.maxLength && value.length > v.maxLength) return { valid: false, value, error: v.message ?? `Must be at most ${v.maxLength} characters.` };
    if (v.pattern) {
      try {
        if (!new RegExp(v.pattern).test(value)) return { valid: false, value, error: v.message ?? 'Invalid format.' };
      } catch { /* invalid pattern */ }
    }
  }
  return { valid: true, value };
}

function flowSignature(flow: FlowConfig | undefined): unknown {
  if (!flow) return undefined;
  try {
    return JSON.stringify(flow);
  } catch {
    return flow; // not serialisable — fall back to reference identity
  }
}

export function useChat() {
  const { state, dispatch, props, pluginManager, pluginManagerRef } = useChatContext();
  const flowRef = useRef<FlowEngine | null>(null);
  const flowStartedRef = useRef(false);

  // Keep fresh references for use inside async callbacks (avoids stale closures)
  const stateRef = useRef(state);
  stateRef.current = state;
  const propsRef = useRef(props);
  propsRef.current = props;

  const localPluginsRef = useRef(pluginManager ?? null);
  localPluginsRef.current = pluginManager ?? null;
  const pluginsRef = pluginManagerRef ?? localPluginsRef;

  const runIdRef = useRef(0);
  const cancelPendingSteps = () => { runIdRef.current += 1; };
  const isStale = (runId: number) => runId !== runIdRef.current;

  const objectUrlsRef = useRef<string[]>([]);
  const revokeObjectUrls = () => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
  };
  useEffect(() => () => revokeObjectUrls(), []);

  // Live agent hook
  const { sendLiveMessage, sendTyping, requestTransfer } = useLiveAgent({
    config: props.liveAgent,
    dispatch,
    messages: state.messages,
  });

  // Initialize flow engine
  const flowKey = useMemo(() => flowSignature(props.flow), [props.flow]);
  useEffect(() => {
    const flow = propsRef.current.flow;
    if (flow) {
      cancelPendingSteps();
      flowRef.current = new FlowEngine(flow);
      flowStartedRef.current = false;
    }
  }, [flowKey]);

  const toAttachments = useCallback((files: File[], label?: string): MessageAttachment[] => (
    files.map((file) => {
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.push(url);
      return { name: file.name, url, type: file.type, size: file.size, label };
    })
  ), []);

  const setFlowData = useCallback(
    (key: string, value: unknown) => {
      flowRef.current?.setData(key, value);
      dispatch({ type: ChatActionType.SetData, payload: { [key]: value } });
    },
    [dispatch],
  );

  const markMessage = useCallback(
    (id: string, flags: Record<string, unknown>) => {
      const msg = stateRef.current.messages.find((m) => m.id === id);
      dispatch({ type: ChatActionType.UpdateMessage, payload: { id, updates: { metadata: { ...msg?.metadata, ...flags } } } });
    },
    [dispatch],
  );

  const addBotMessage = useCallback(
    async (text: string, extras?: Partial<ChatMessage>) => {
      const runId = runIdRef.current;
      dispatch({ type: ChatActionType.SetTyping, payload: true });
      await delay(400);
      const msg: ChatMessage = {
        id: uid(),
        sender: 'bot',
        text,
        timestamp: Date.now(),
        ...extras,
      };
      // Let plugins see bot messages too
      const plugins = pluginsRef.current;
      const finalMsg = plugins ? await plugins.onMessage(msg) : msg;
      if (isStale(runId)) return;
      dispatch({ type: ChatActionType.SetTyping, payload: false });
      dispatch({ type: ChatActionType.AddMessage, payload: finalMsg });
      propsRef.current.callbacks?.onMessageReceive?.(finalMsg);
    },
    [dispatch],
  );

  const addSystemMessage = useCallback(
    (text: string) => {
      dispatch({
        type: ChatActionType.AddMessage,
        payload: { id: uid(), sender: 'system', text, timestamp: Date.now() },
      });
    },
    [dispatch],
  );

  // Use a ref so processFlowStep can call itself recursively without stale closure
  const processFlowStepRef = useRef<(stepId: string, runId: number) => Promise<void>>(async () => {});
  // `sendMessage` is defined further down; commands reach it through this ref.
  const sendMessageRef = useRef<(text: string, extras?: Partial<ChatMessage>) => Promise<void>>(async () => {});
  processFlowStepRef.current = async (stepId: string, runId: number) => {
    const engine = flowRef.current;
    if (!engine || isStale(runId)) return;

    const step = engine.getStep(stepId);
    if (!step) return;

    // Conditional rendering: skip step if visibleIf condition is not met
    if (!engine.isStepVisible(step)) {
      const nextId = engine.resolveNext(step);
      if (nextId) {
        await processFlowStepRef.current(nextId, runId);
      }
      return;
    }

    // Sub-flow composition: enter sub-flow if defined
    if (step.subFlow) {
      const subStart = engine.getSubFlowStartStep(step);
      if (subStart) {
        // Register sub-flow steps temporarily
        step.subFlow.steps.forEach((s) => {
          engine['steps'].set(s.id, {
            ...s,
            // Wire sub-flow's terminal step back to parent's onSubFlowComplete
            next: s.next ?? step.onSubFlowComplete,
          });
        });
        await processFlowStepRef.current(step.subFlow.startStep, runId);
        return;
      }
    }

    // Track step history for /back navigation
    engine.pushHistory(stepId);

    const plugins = pluginsRef.current;
    dispatch({ type: ChatActionType.SetStep, payload: stepId });
    plugins?.emitEvent('stepChange', { stepId });
    dispatch({ type: ChatActionType.SetTyping, payload: true });
    await delay(step.delay ?? 500);
    if (isStale(runId)) return;

    const messages: ChatMessage[] = [];
    for (const m of engine.buildMessages(step)) {
      messages.push(plugins ? await plugins.onMessage(m) : m);
    }
    if (isStale(runId)) return;
    dispatch({ type: ChatActionType.SetTyping, payload: false });
    dispatch({ type: ChatActionType.AddMessages, payload: messages });

    messages.forEach((m) => propsRef.current.callbacks?.onMessageReceive?.(m));

    // Handle async action (API calls, verification, etc.)
    if (step.asyncAction) {
      const handler = propsRef.current.actionHandlers?.[step.asyncAction.handler];
      if (handler) {
        const statusMsgId = uid();
        // Show loading/status message
        dispatch({
          type: ChatActionType.AddMessage,
          payload: {
            id: statusMsgId,
            sender: 'bot',
            text: step.asyncAction.loadingMessage ?? 'Processing...',
            timestamp: Date.now(),
          },
        });

        const ctx: ActionContext = {
          updateMessage: (text: string) => {
            dispatch({ type: ChatActionType.UpdateMessage, payload: { id: statusMsgId, updates: { text } } });
          },
        };

        try {
          const result = await handler(engine.getData(), ctx);

          // Update status message with final text
          const finalMsg =
            result.message ??
            (result.status === 'success'
              ? (step.asyncAction.successMessage ?? 'Done!')
              : (step.asyncAction.errorMessage ?? 'Something went wrong.'));
          dispatch({ type: ChatActionType.UpdateMessage, payload: { id: statusMsgId, updates: { text: finalMsg } } });
          if (isStale(runId)) return;

          // Merge result data into collected data
          if (result.data) {
            engine.mergeData(result.data);
            dispatch({ type: ChatActionType.SetData, payload: result.data });
          }

          // Route based on result
          const nextStepId = resolveAsyncRoute(step, result);
          if (nextStepId) {
            await delay(600);
            processFlowStepRef.current(nextStepId, runId);
          }
        } catch {
          dispatch({
            type: ChatActionType.UpdateMessage,
            payload: { id: statusMsgId, updates: { text: step.asyncAction.errorMessage ?? '❌ Something went wrong.' } },
          });
          if (step.asyncAction.onError) {
            await delay(600);
            processFlowStepRef.current(step.asyncAction.onError, runId);
          }
        }
        return; // async action handles routing — don't auto-advance
      }
    }

    // If step has a custom component, wait for onComplete — don't auto-advance
    if (step.component && propsRef.current.components?.[step.component]) {
      return;
    }

    // Auto-advance if no user input required
    if (!step.quickReplies && !step.form && !step.input && step.next) {
      await delay(300);
      processFlowStepRef.current(step.next, runId);
    }
  };

  /** Determine next step from async action result */
  function resolveAsyncRoute(
    step: { asyncAction?: { onSuccess?: string; onError?: string; routes?: Record<string, string> }; next?: string },
    result: FlowActionResult,
  ): string | undefined {
    // 1. Explicit next from result
    if (result.next) return result.next;
    // 2. Routes map
    if (step.asyncAction?.routes?.[result.status]) return step.asyncAction.routes[result.status];
    // 3. Success/error defaults
    if (result.status === 'success' && step.asyncAction?.onSuccess) return step.asyncAction.onSuccess;
    if (result.status === 'error' && step.asyncAction?.onError) return step.asyncAction.onError;
    // 4. Fallback
    return step.next;
  }

  const processFlowStep = useCallback(
    (stepId: string) => {
      // Stepping the flow explicitly counts as starting it, so the auto-start
      // effect doesn't also inject the root step on top (e.g. a home-screen
      // action that jumps straight to a step).
      flowStartedRef.current = true;
      return processFlowStepRef.current(stepId, runIdRef.current);
    },
    [],
  );

  const endFlow = useCallback(() => {
    const data = flowRef.current?.getData() ?? {};
    pluginsRef.current?.emitEvent('flowEnd', data);
    propsRef.current.callbacks?.onFlowEnd?.(data);
    dispatch({ type: ChatActionType.SetStep, payload: null });
  }, [dispatch]);

  /** Go back to the previous step */
  const goBack = useCallback(() => {
    const engine = flowRef.current;
    if (!engine || !engine.canGoBack()) {
      addSystemMessage('There is no previous step to go back to.');
      return;
    }
    cancelPendingSteps();
    dispatch({ type: ChatActionType.ClearQuickReplies });
    const prevStepId = engine.popHistory();
    if (prevStepId) {
      processFlowStep(prevStepId);
    } else {
      addSystemMessage('There is no previous step to go back to.');
    }
  }, [dispatch, processFlowStep, addSystemMessage]);

  const resetSession = useCallback((releaseFiles: boolean) => {
    cancelPendingSteps();
    const engine = flowRef.current;
    if (engine) {
      engine.reset();
    }
    flowStartedRef.current = false;
    dispatch({ type: ChatActionType.ResetChat });
    pluginsRef.current?.emitEvent('restart');
    if (releaseFiles) revokeObjectUrls();
    // Re-start the flow after reset
    if (engine) {
      flowStartedRef.current = true;
      processFlowStep(engine.getStartStepId());
    }
  }, [dispatch, processFlowStep]);

  /** Restart the entire conversation */
  const restartSession = useCallback(() => resetSession(true), [resetSession]);

  /** Fresh thread that keeps earlier threads' file previews alive (they may still be listed). */
  const startNewSession = useCallback(() => resetSession(false), [resetSession]);

  /** Show another conversation's messages. The flow stays finished; free text routes as usual. */
  const replaceMessages = useCallback((messages: ChatMessage[]) => {
    cancelPendingSteps();
    flowStartedRef.current = true;
    dispatch({ type: ChatActionType.LoadMessages, payload: messages });
  }, [dispatch]);

  /** Handle slash commands. Returns true if the text was a command. */
  const handleCommandRef = useRef<(text: string) => boolean>(() => false);
  handleCommandRef.current = (text: string): boolean => {
    const parsed = parseCommand(text);
    if (!parsed) return false;

    const { args } = parsed;
    const commands = resolveCommands(propsRef.current.slashCommands);
    const match =
      commands.find((c) => c.name === parsed.name)
      ?? commands.find((c) => c.aliases?.some((a) => a.toLowerCase() === parsed.name));
    const name = match?.name ?? parsed.name;

    // A custom handler wins, including for a name that shadows a built-in.
    if (match?.handler) {
      const ctx: SlashCommandContext = {
        addBotMessage,
        addSystemMessage,
        sendMessage: (t) => void sendMessageRef.current(t),
        goToStep: (stepId) => void processFlowStep(stepId),
        goBack,
        restart: restartSession,
        data: flowRef.current?.getData() ?? {},
        args,
      };
      void match.handler(ctx);
      return true;
    }

    switch (name) {
      case 'help': {
        const lines = commands
          .filter((c) => !c.hidden)
          .map((c) => `**/${c.name}**${c.description ? ` — ${c.description}` : ''}`)
          .join('\n');
        addSystemMessage(`Available commands:\n${lines}`);
        return true;
      }
      case 'cancel':
      case 'back': {
        goBack();
        return true;
      }
      case 'restart': {
        restartSession();
        return true;
      }
      default:
        addSystemMessage(`Unknown command: /${name}. Type /help for available commands.`);
        return true;
    }
  };

  /** Handle completion from a custom component rendered in a step */
  const handleComponentComplete = useCallback(
    (result?: FlowActionResult, messageId?: string) => {
      const engine = flowRef.current;
      const currentStepId = stateRef.current.currentStepId;
      if (!engine || !currentStepId) return;

      if (messageId) {
        const meta = stateRef.current.messages.find((m) => m.id === messageId)?.metadata;
        if (meta?.completed) return;
        if (meta?.stepId && meta.stepId !== currentStepId) return;
        markMessage(messageId, { completed: true });
      }

      const step = engine.getStep(currentStepId);
      if (!step) return;

      // Merge result data
      if (result?.data) {
        engine.mergeData(result.data);
        dispatch({ type: ChatActionType.SetData, payload: result.data });
      }

      // Show optional message
      if (result?.message) {
        dispatch({
          type: ChatActionType.AddMessage,
          payload: { id: uid(), sender: 'bot', text: result.message, timestamp: Date.now() },
        });
      }

      // Determine next step
      const nextStepId = result?.next ?? step.next;
      if (nextStepId) {
        processFlowStep(nextStepId);
      } else {
        endFlow();
      }
    },
    [dispatch, processFlowStep, markMessage, endFlow],
  );

  const sendMessage = useCallback(
    async (text: string, extras?: Partial<ChatMessage>) => {
      // Check for slash commands first
      if (parseCommand(text)) {
        if (extras?.attachments?.length) {
          dispatch({ type: ChatActionType.AddMessage, payload: { id: uid(), sender: 'user', text, timestamp: Date.now(), ...extras } });
        }
        handleCommandRef.current(text);
        return;
      }

      const runId = runIdRef.current;
      const msg: ChatMessage = {
        id: uid(),
        sender: 'user',
        text,
        timestamp: Date.now(),
        ...extras,
      };

      // Run middleware pipeline if configured
      const middlewares = propsRef.current.middleware;
      if (middlewares && middlewares.length > 0) {
        const data = flowRef.current?.getData() ?? {};
        const result = runMiddleware(msg, data, middlewares);
        if (!result) return; // Middleware blocked the message
        Object.assign(msg, result);
      }

      // Let plugins transform the message before dispatching
      const plugins = pluginsRef.current;
      const finalMsg = plugins ? await plugins.onMessage(msg) : msg;
      dispatch({ type: ChatActionType.AddMessage, payload: finalMsg });
      propsRef.current.callbacks?.onMessageSend?.(finalMsg);
      propsRef.current.callbacks?.onSubmit?.({ message: finalMsg.text });

      // ── Live agent mode — forward to server ──────────────────
      if (stateRef.current.isLiveAgent) {
        sendLiveMessage(finalMsg.text ?? '');
        return;
      }

      const currentStepId = stateRef.current.currentStepId;
      const typingMs = propsRef.current.typingDelay ?? 0;

      /**
       * Free text → keywords (incl. the greeting shortcut), then `fallbackMessage`. `quickReplies` stay on the reply
       * when the text arrived at a quick-reply step, so the visitor can still pick an option. Returns false when
       * nothing answered it.
       */
      const answerFreeText = async (quickReplies?: ChatMessage['quickReplies']): Promise<boolean> => {
        const keywords: KeywordRoute[] = [...(propsRef.current.keywords ?? [])];
        if (propsRef.current.greetingResponse) {
          keywords.push({
            patterns: GREETING_PATTERNS,
            response: propsRef.current.greetingResponse,
            matchType: 'exact',
            priority: -1,
          });
        }
        const match = keywords.length > 0 ? findKeywordMatch(text.trim(), keywords) : null;
        if (match?.next && flowRef.current) {
          if (typingMs > 0) await delay(typingMs);
          if (isStale(runId)) return true;
          if (quickReplies) dispatch({ type: ChatActionType.ClearQuickReplies });
          processFlowStep(match.next);
          return true;
        }
        const fb = propsRef.current.fallbackMessage;
        const reply = match?.response ?? (typeof fb === 'function' ? fb(text) : fb);
        if (!reply) return false;
        if (typingMs > 0) await delay(typingMs);
        await addBotMessage(reply, quickReplies ? { quickReplies } : undefined);
        return true;
      };

      // ── Active flow step ─────────────────────────────────────
      if (flowRef.current && currentStepId) {
        const step = flowRef.current.getStep(currentStepId);
        if (step) {
          // Block text input during async action or component steps
          if (step.asyncAction || step.component) {
            addBotMessage("Please wait, I'm still processing. You can type /back to go back.");
            return;
          }
          // If this step has quick replies, try to match user text
          if (flowRef.current.stepExpectsQuickReply(step)) {
            const matched = flowRef.current.matchQuickReply(step, text);
            if (matched) {
              dispatch({ type: ChatActionType.ClearQuickReplies });
              setFlowData(step.id, matched.value);
              const nextId = flowRef.current.resolveNext(step, matched.value);
              if (nextId) {
                processFlowStep(nextId);
              } else {
                endFlow();
              }
            } else if (!(await answerFreeText(step.quickReplies))) {
              addBotMessage(
                "I didn't quite get that. Please choose one of the options below:",
                { quickReplies: step.quickReplies },
              );
            }
          } else if (flowRef.current.stepExpectsForm(step)) {
            addBotMessage("Please fill out the form above to continue.");
          } else if (step.input) {
            // ── Input step with validation ──
            const result = validateInput(text, step.input);
            if (!result.valid) {
              addBotMessage(result.error ?? 'Invalid input. Please try again.');
              return;
            }
            setFlowData(step.id, result.value);
            const nextId = flowRef.current.resolveNext(step, result.value);
            if (nextId) {
              processFlowStep(nextId);
            } else {
              addBotMessage("Thanks for your message! Our team will get back to you soon. \u{1F64C}");
              endFlow();
            }
          } else {
            // Normal text input step
            setFlowData(step.id, text);
            const nextId = flowRef.current.resolveNext(step, text);
            if (nextId) {
              processFlowStep(nextId);
            } else {
              addBotMessage("Thanks for your message! Our team will get back to you soon. \u{1F64C}");
              endFlow();
            }
          }
          return;
        }
      }

      // ── No active flow step — try keyword / greeting / fallback ──
      if (await answerFreeText()) return;

      // Nothing handled it — fire unhandled callback
      propsRef.current.callbacks?.onUnhandledMessage?.(text, { currentStepId });
    },
    [dispatch, addBotMessage, processFlowStep, sendLiveMessage, setFlowData, endFlow],
  );
  sendMessageRef.current = sendMessage;

  const startFlow = useCallback(() => {
    const engine = flowRef.current;
    if (!engine || flowStartedRef.current) return;
    flowStartedRef.current = true;
    processFlowStep(engine.getStartStepId());
  }, [processFlowStep]);

  // Auto-start flow when all conditions are met
  useEffect(() => {
    if (
      flowKey !== undefined &&
      !state.showWelcome &&
      state.isLoggedIn &&
      !flowStartedRef.current
    ) {
      startFlow();
    }
  }, [flowKey, state.showWelcome, state.isLoggedIn, startFlow]);

  const handleQuickReply = useCallback(
    async (value: string, label: string) => {
      dispatch({ type: ChatActionType.ClearQuickReplies });
      // Add user message
      const msg: ChatMessage = {
        id: uid(),
        sender: 'user',
        text: label,
        timestamp: Date.now(),
      };
      const plugins = pluginsRef.current;
      const finalMsg = plugins ? await plugins.onMessage(msg) : msg;
      dispatch({ type: ChatActionType.AddMessage, payload: finalMsg });
      plugins?.emitEvent('quickReply', { value, label });
      propsRef.current.callbacks?.onQuickReply?.(value, label);

      // Continue flow
      const currentStepId = stateRef.current.currentStepId;
      if (flowRef.current && currentStepId) {
        const step = flowRef.current.getStep(currentStepId);
        if (step) {
          setFlowData(step.id, value);
          const nextId = flowRef.current.resolveNext(step, value);
          if (nextId) {
            processFlowStep(nextId);
          } else {
            endFlow();
          }
        }
      }
    },
    [dispatch, processFlowStep, setFlowData, endFlow],
  );

  const handleFormSubmit = useCallback(
    async (formId: string, data: Record<string, unknown>, messageId?: string) => {
      if (messageId) markMessage(messageId, { submitted: true });
      dispatch({ type: ChatActionType.SetData, payload: data });
      if (flowRef.current) {
        flowRef.current.mergeData(data);
      }

      const currentStep = flowRef.current && stateRef.current.currentStepId
        ? flowRef.current.getStep(stateRef.current.currentStepId)
        : undefined;
      const formConfig =
        (messageId ? stateRef.current.messages.find((m) => m.id === messageId)?.form : undefined)
        ?? (propsRef.current.loginForm?.id === formId ? propsRef.current.loginForm : undefined)
        ?? (currentStep?.form?.id === formId ? currentStep.form : undefined);

      // Build field name → { label, optionMap } lookup
      const fieldMeta = new Map<string, { label: string; optionMap?: Map<string, string> }>();
      if (formConfig) {
        for (const f of formConfig.fields) {
          const optionMap = f.options
            ? new Map(f.options.map((o) => [o.value, o.label]))
            : undefined;
          fieldMeta.set(f.name, { label: f.label ?? f.name, optionMap });
        }
      }

      // Summary message with friendly labels. Uploaded files become
      // attachments rather than text, so their names truncate with an
      // ellipsis and reveal in full on hover.
      const attachments: MessageAttachment[] = [];
      const summaryLines: string[] = [];

      for (const [k, v] of Object.entries(data)) {
        if (v === undefined || v === '') continue;
        const meta = fieldMeta.get(k);
        const displayKey = meta?.label ?? k;

        const files = filesFromValue(v);
        if (files.length > 0) {
          attachments.push(...toAttachments(files, displayKey));
          continue;
        }

        const displayVal = formatFieldValue(v, meta?.optionMap);
        if (displayVal !== '') summaryLines.push(`${displayKey}: ${displayVal}`);
      }

      const msg: ChatMessage = {
        id: uid(),
        sender: 'user',
        text: summaryLines.join('\n'),
        ...(attachments.length > 0 ? { attachments } : {}),
        formData: data,
        metadata: { formId },
        timestamp: Date.now(),
      };
      const plugins = pluginsRef.current;
      const finalMsg = plugins ? await plugins.onMessage(msg) : msg;
      dispatch({ type: ChatActionType.AddMessage, payload: finalMsg });
      await plugins?.onSubmit(data);

      await propsRef.current.callbacks?.onFormSubmit?.(formId, data);

      // Forms sent by plugins (e.g. an AI agent) must not advance the flow
      const step = flowRef.current && stateRef.current.currentStepId
        ? flowRef.current.getStep(stateRef.current.currentStepId)
        : undefined;
      if (flowRef.current && step?.form?.id === formId) {
        const nextId = flowRef.current.resolveNext(step);
        if (nextId) {
          processFlowStep(nextId);
        } else {
          endFlow();
        }
      }
    },
    [dispatch, processFlowStep, markMessage, toAttachments, endFlow],
  );

  const handleLogin = useCallback(
    async (data: Record<string, unknown>) => {
      const plugins = pluginsRef.current;
      await plugins?.onSubmit(data);
      plugins?.emitEvent('login', data);
      await propsRef.current.callbacks?.onLogin?.(data);
      dispatch({ type: ChatActionType.SetLoggedIn, payload: true });
    },
    [dispatch],
  );

  const toggleChat = useCallback(() => {
    const willOpen = !stateRef.current.isOpen;
    dispatch({ type: ChatActionType.ToggleOpen });
    if (willOpen) {
      pluginsRef.current?.emitEvent('open');
      propsRef.current.callbacks?.onOpen?.();
    } else {
      pluginsRef.current?.emitEvent('close');
      propsRef.current.callbacks?.onClose?.();
    }
  }, [dispatch]);

  const dismissWelcome = useCallback(() => {
    dispatch({ type: ChatActionType.DismissWelcome });
  }, [dispatch]);

  return {
    state,
    sendMessage,
    addBotMessage,
    handleQuickReply,
    handleFormSubmit,
    handleLogin,
    toggleChat,
    dismissWelcome,
    startFlow,
    processFlowStep,
    goBack,
    restartSession,
    startNewSession,
    replaceMessages,
    handleComponentComplete,
    requestTransfer,
    sendTyping,
    toAttachments,
  };
}
