# Conversations & Rating

Split long chats into separate conversations, ask for a rating when one ends, and keep links in
messages safe.

## Conversation list

```tsx
<ChatBot flow={flow} conversations={{ persist: true, allowDelete: true }} />
```

The list shows each conversation's title, last message, date and unread count. Unread rows are
bold with a count badge. Opening a row slides the thread in from the right; the header back
button slides back to the list. With [`navigation`](./navigation.md), the **Messages** tab shows
the list and the tab bar stays visible on it.

The date column reads as the time today, "Yesterday", the weekday within a week, and a short
date after that.

### Who owns the list

**The widget (default).** Leave out `items`. A new chat joins the list once the visitor sends a
message in it; its title is that first message. `persist: true` keeps the list in `localStorage`
(pass a string to choose the key). Reopening an old conversation shows its history; anything typed
next goes to keywords, AI or a live agent. **New conversation** starts the flow again.

**Your app.** Pass `items` and fill threads with `loadMessages`:

```tsx
<ChatBot
  conversations={{
    items: threads,                                     // ConversationSummary[]
    loadMessages: (id) => api.messages(id),             // ChatMessage[] | Promise<ChatMessage[]>
    onCreate: async () => (await api.createThread()).id,
    onSelect: (id) => api.markRead(id),
    onDelete: (id) => api.deleteThread(id),
    allowDelete: true,
  }}
/>
```

```ts
interface ConversationSummary {
  id: string;
  title?: string;
  preview?: string;          // last message line
  updatedAt: number;         // epoch ms — sort order and date column
  unreadCount?: number;      // > 0 marks the row unread
  avatar?: ReactNode | string;
  metadata?: Record<string, unknown>;
}
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enabled` | `boolean` | `true` | Keep the config but turn the list off |
| `items` | `ConversationSummary[]` | — | Your own list; omit to let the widget manage it |
| `loadMessages` | `(id) => ChatMessage[] \| Promise<…>` | — | Messages for a conversation being opened |
| `onSelect` / `onCreate` / `onDelete` | functions | — | `onCreate` may return the new id when you own the list |
| `allowCreate` | `boolean` | `true` | Show **New conversation** |
| `allowDelete` | `boolean` | `false` | Show a delete button on each row |
| `title` | `string` | `'Messages'` | Header title on the list |
| `newLabel` / `emptyText` / `previewPlaceholder` | `string` | — | Button text, empty list text, empty preview text |
| `defaultTitle` | `string` | `'New conversation'` | Title before the first visitor message |
| `formatDate` | `(ts) => string` | built in | Date column formatter |
| `startOnList` | `boolean` | `true` | Open on the list rather than the current thread |
| `persist` | `boolean \| string` | `false` | Built-in mode: keep the list in `localStorage` |

### Customising

```tsx
customizeChat={{
  conversationItem: { component: MyRow },               // one row: ConversationItemProps
  conversationList: { newLabel: 'Ask something new' },  // tweak the built-in list
  // conversationList: { component: MyList },           // or replace it: ConversationListProps
}}
```

Custom headers get `ctx.conversationId`, `ctx.conversationView` (`'list'` / `'thread'`) and
`ctx.openConversationList()`. Home-screen actions get `ctx.openConversations()`.

Plugins receive `conversation:open`, `conversation:create` and `conversation:delete` events.

## Rating card

`ratingPlugin` posts a 1–5 star card with an optional comment and Submit/Skip at the end of the
flow. See [ratingPlugin](./plugins.md#ratingplugin) for its options.

```tsx
<ChatBot
  plugins={[ratingPlugin({ endpoint: '/api/csat', onRate: (rating, comment) => track(rating, comment) })]}
  customizeChat={{
    ratingCard: {
      labels: ['Terrible', 'Bad', 'Okay', 'Good', 'Excellent'],
      submitLabel: 'Send',
      commentPlaceholder: 'Anything we could do better?',
    },
    // ratingCard: { component: MyRatingCard },        // full replacement, same RatingCardProps
  }}
/>
```

Add a card to any message yourself with `rating: { scale: 5 }`. Answers are written back to the
message and emitted as `rating:submit` (`{ rating, comment, messageId }`) or `rating:skip`.
`<RatingCard />` is exported for use outside the widget too.

## Safe links

Markdown links are sanitised:

- `javascript:`, `data:` and `vbscript:` links never render.
- Only `https:`, `mailto:` and `tel:` are clickable by default. Allow plain `http://` with
  `allowHttp: true`.
- `allowedDomains` limits web links to your hosts. The `www.` form is accepted unless
  `allowWww: false`; `*.example.com` matches subdomains.

```tsx
<ChatBot markdown={{ allowedDomains: ['example.com', '*.example.org'] }} />
```

Blocked links render as plain text with a "Link blocked" tooltip. `sanitizeLinkUrl(url, options)`
is exported if you render links yourself.

## Side-panel layout

```tsx
<ChatBot layout="side-panel" position="bottom-right" />
```

A full-height drawer docked to the `position` side, sliding in from that edge.
