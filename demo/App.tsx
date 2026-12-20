import React, { useState, useCallback, useEffect } from 'react';
import { ChatBot, analyticsPlugin } from '@enjoys/react-chatbot-plugin';
import {
  HandWaving, LinkSimple, ArrowsSplit, Keyboard, ListChecks, Lock, Paperclip,
  CheckCircle, ArrowsClockwise, MapTrifold, XCircle, ShoppingCart, MagicWand, Key,
  PuzzlePiece, Palette, SlidersHorizontal, Plug, Headset, MarkdownLogo, Trophy,
  Package, NotePencil, Lightning, SquaresFour, Heart, GithubLogo, Phone, House,
  ChatsCircle, ChatCircleDots, CaretRight, Sparkle, ChatsTeardrop,
  type Icon, type IconProps,
} from '@phosphor-icons/react';
import { allDemos, categories } from './demos';
import type { DemoConfig } from './demos';
import { CodePanel } from './CodePanel';
import { DocsPage, DOCS_INDEX } from './DocsPage';
import { Hero } from './Hero';

// ─── Hash routes: #/demo/<id>, #/docs/<slug>[/<anchor>] ───────────

const Route = { Home: 'home', Demo: 'demo', Docs: 'docs' } as const;

type Route =
  | { kind: typeof Route.Home }
  | { kind: typeof Route.Demo; demo: DemoConfig }
  | { kind: typeof Route.Docs; slug: string; anchor?: string };

function parseRoute(hash: string): Route {
  const [kind, a, b] = hash.replace(/^#\/?/, '').split('/');
  if (kind === Route.Docs) return { kind: Route.Docs, slug: a || DOCS_INDEX, anchor: b };
  const demo = kind === Route.Demo ? allDemos.find((d) => d.id === a) : undefined;
  return demo ? { kind: Route.Demo, demo } : { kind: Route.Home };
}

function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

const TopNav: React.FC<{ route: Route }> = ({ route }) => (
  <nav className="top-nav">
    <a href="#/" className="top-nav__brand">
      <span className="top-nav__mark"><ChatCircleDots size={18} weight="fill" /></span>
      @enjoys/react-chatbot-plugin
    </a>
    <div className="top-nav__links">
      <a href="#/" className={route.kind !== Route.Docs ? 'active' : ''}>Demos</a>
      <a href={`#/docs/${DOCS_INDEX}`} className={route.kind === Route.Docs ? 'active' : ''}>Docs</a>
      <a className="top-nav__cta" href="https://github.com/enjoys-in/react-chatbot-plugin" target="_blank" rel="noopener noreferrer">
        <GithubLogo size={15} weight="fill" /> GitHub
      </a>
    </div>
  </nav>
);

// ─── Icon Maps (demo/category id → Phosphor icon) ─────────────────

const demoIcons: Record<string, Icon> = {
  'basic-greeting': HandWaving,
  'multi-step': LinkSimple,
  'conditional-branching': ArrowsSplit,
  'slash-commands': Keyboard,
  'forms-showcase': ListChecks,
  'login-form': Lock,
  'file-upload': Paperclip,
  'input-validation': CheckCircle,
  'async-actions': ArrowsClockwise,
  'dynamic-routing': MapTrifold,
  'error-handling': XCircle,
  'ecommerce-bot': ShoppingCart,
  'onboarding-wizard': MagicWand,
  'keyword-fallback': Key,
  'custom-components': PuzzlePiece,
  'custom-fields': Palette,
  'customize-chat': SlidersHorizontal,
  'ai-chat': Sparkle,
  'plugin-showcase': Plug,
  'live-agent': Headset,
  'markdown-rendering': MarkdownLogo,
  'all-plugins-demo': Trophy,
  'voice-call': Phone,
  'home-screen': House,
  'messenger-nav': ChatsCircle,
  conversations: ChatsTeardrop,
};

const categoryIcons: Record<string, Icon> = {
  basic: Package,
  forms: NotePencil,
  advanced: Lightning,
  components: PuzzlePiece,
  plugins: Plug,
};

const DemoIcon: React.FC<{ id: string } & IconProps> = ({ id, ...props }) => {
  const Ico = demoIcons[id];
  return Ico ? <Ico {...props} /> : null;
};

const CategoryIcon: React.FC<{ id: string } & IconProps> = ({ id, ...props }) => {
  const Ico = categoryIcons[id];
  return Ico ? <Ico {...props} /> : null;
};

const NpmIcon: React.FC<{ size?: number }> = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 576 512" fill="currentColor" style={{ verticalAlign: '-2px', marginRight: 4 }} aria-hidden="true">
    <path d="M288 288h-32v-64h32v64zm288-128v192H288v32H160v-32H0V160h576zm-416 32H32v128h64v-96h32v96h32V192zm160 0H192v160h64v-32h64V192zm224 0H352v128h64v-96h32v96h32v-96h32v96h32V192z" />
  </svg>
);

// ─── Demo Card ───────────────────────────────────────

const DemoCard: React.FC<{ demo: DemoConfig; onClick: () => void }> = ({ demo, onClick }) => (
  <button onClick={onClick} className="demo-card">
    <span className="demo-card__icon"><DemoIcon id={demo.id} size={20} weight="regular" /></span>
    <div className="demo-card__body">
      <h3 className="demo-card__title">{demo.title}</h3>
      <p className="demo-card__desc">{demo.description}</p>
    </div>
    <span className="demo-card__arrow"><CaretRight size={16} weight="bold" /></span>
  </button>
);

// ─── App ─────────────────────────────────────────────────────────

export const App: React.FC = () => {
  const route = useRoute();
  const activeDemo = route.kind === Route.Demo ? route.demo : null;
  const [filter, setFilter] = useState<string>('all');

  const selectDemo = useCallback((demo: DemoConfig) => {
    window.location.hash = `#/demo/${demo.id}`;
    window.scrollTo({ top: 0 });
  }, []);

  const goBack = useCallback(() => {
    window.location.hash = '#/';
  }, []);

  useEffect(() => {
    document.title = activeDemo
      ? `${activeDemo.title} · React ChatBot Plugin`
      : route.kind === Route.Docs
        ? 'Docs · React ChatBot Plugin'
        : 'React ChatBot Plugin — Customizable Chat Widget Demos | @enjoys/react-chatbot-plugin';
  }, [activeDemo, route.kind]);

  if (route.kind === Route.Docs) {
    return (
      <div className="app">
        <TopNav route={route} />
        <DocsPage slug={route.slug} anchor={route.anchor} />
      </div>
    );
  }

  const filtered = filter === 'all' ? allDemos : allDemos.filter((d) => d.category === filter);

  return (
    <div className="app">
      <TopNav route={route} />
      {activeDemo ? (
        <header className="app-header">
          <div className="app-header__inner">
            <button onClick={goBack} className="back-btn">← Back</button>
            <div>
              <h1 className="app-header__title">
                <DemoIcon id={activeDemo.id} size={22} weight="regular" />
                {activeDemo.title}
              </h1>
              <p className="app-header__subtitle">{activeDemo.description}</p>
            </div>
          </div>
        </header>
      ) : (
        <Hero />
      )}

      {/* Demo Grid */}
      {!activeDemo && (
        <main className="main">
          {/* Category Filter */}
          <div className="filter-bar">
            <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
                <SquaresFour size={14} weight="regular" /> All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`filter-btn ${filter === cat.id ? 'active' : ''}`}
                onClick={() => setFilter(cat.id)}
              >
                <CategoryIcon id={cat.id} size={14} weight="regular" /> {cat.label}
              </button>
            ))}
          </div>

          {/* Cards */}
          <div className="demo-grid">
            {filtered.map((demo) => (
              <DemoCard key={demo.id} demo={demo} onClick={() => selectDemo(demo)} />
            ))}
          </div>
        </main>
      )}

      {/* Active Demo Info */}
      {activeDemo && (
        <main className="main">
          <div className="active-info">
            <p>Open the <strong>chat widget</strong> in the bottom-right corner to interact with this demo. The code below is everything it takes.</p>
            <div className="active-info__meta">
              <span className="badge">{activeDemo.category}</span>
              {activeDemo.actionHandlers && <span className="badge">async actions</span>}
              {activeDemo.components && <span className="badge">custom components</span>}
              {activeDemo.loginForm && <span className="badge">login form</span>}
              {activeDemo.fileUpload?.enabled && <span className="badge">file upload</span>}
              {activeDemo.renderFormField && <span className="badge">custom fields</span>}
              {activeDemo.customizeChat && <span className="badge">customizeChat</span>}
              {activeDemo.plugins && <span className="badge">plugins</span>}
            </div>
          </div>
          <CodePanel demo={activeDemo} />
        </main>
      )}

      {/* Footer */}
      <footer className="demo-footer">
        Made with <Heart size={13} weight="fill" style={{ verticalAlign: '-2px' }} /> by <a href="https://github.com/enjoys-in" target="_blank" rel="noopener noreferrer">Enjoys</a> · <a href="https://www.npmjs.com/package/@enjoys/react-chatbot-plugin" target="_blank" rel="noopener noreferrer"><NpmIcon /> npm</a> · <a href="https://github.com/enjoys-in/react-chatbot-plugin" target="_blank" rel="noopener noreferrer"><GithubLogo size={13} weight="fill" style={{ verticalAlign: '-2px', marginRight: 4 }} /> GitHub</a>
      </footer>

      {/* ChatBot — only rendered when a demo is selected */}
      {activeDemo && (
        <ChatBot
          key={activeDemo.id}
          flow={activeDemo.flow}
          loginForm={activeDemo.loginForm}
          homeScreen={activeDemo.homeScreen}
          navigation={activeDemo.navigation}
          conversations={activeDemo.conversations}
          layout={activeDemo.layout}
          slashCommands={activeDemo.slashCommands}
          botAvatar={activeDemo.botAvatar}
          theme={{ mode: 'auto' }}
          components={activeDemo.components}
          actionHandlers={activeDemo.actionHandlers}
          fallbackMessage={activeDemo.fallbackMessage}
          keywords={activeDemo.keywords}
          greetingResponse={activeDemo.greetingResponse}
          typingDelay={activeDemo.typingDelay}
          inputPlaceholder="Type a message or /help..."
          position="bottom-right"
          enableEmoji={activeDemo.enableEmoji ?? true}
          fileUpload={activeDemo.fileUpload ?? { enabled: false }}
          renderFormField={activeDemo.renderFormField}
          customizeChat={{
            header: {
              config: {
                title: activeDemo.title,
                subtitle: activeDemo.category + ' demo',
                showClose: true,
                showMinimize: true,
                showRestart: true,
              },
            },
            branding: {
              config: {
                poweredBy: 'Enjoys ChatBot',
                poweredByUrl: 'https://github.com/enjoys-in/react-chatbot-plugin',
                showBranding: true,
              },
            },
            ...activeDemo.customizeChat,
          }}
          plugins={[
            analyticsPlugin({
              onTrack: (event, data) => console.log(`[${activeDemo.id}] ${event}:`, data),
            }),
            ...(activeDemo.plugins ?? []),
          ]}
          liveAgent={activeDemo.liveAgent}
          markdown={activeDemo.markdown}
          callbacks={{
            onOpen: () => console.log(`[${activeDemo.id}] opened`),
            onClose: () => console.log(`[${activeDemo.id}] closed`),
            onMessageSend: (msg) => console.log(`[${activeDemo.id}] sent:`, msg),
            onLogin: (data) => console.log(`[${activeDemo.id}] login:`, data),
            onFormSubmit: (id, data) => console.log(`[${activeDemo.id}] form "${id}":`, data),
            onQuickReply: (val, label) => console.log(`[${activeDemo.id}] quick reply: ${label} (${val})`),
            onFlowEnd: (data) => console.log(`[${activeDemo.id}] flow ended:`, data),
            onFileUpload: (files) => console.log(`[${activeDemo.id}] files:`, files.map((f) => f.name)),
            onEvent: (event, payload) => console.log(`[${activeDemo.id}] event: ${event}`, payload),
            onUnhandledMessage: (text, ctx) => console.log(`[${activeDemo.id}] unhandled: "${text}"`, ctx),
          }}
        />
      )}
    </div>
  );
};
