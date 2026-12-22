import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Hash,
  Lock,
  MessageSquare,
  Paperclip,
  Pin,
  Plus,
  Search,
  Send,
  Shield,
  Smile,
  Trash2,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { ChatAttachment, ChatMessage } from '../../types';
import { Avatar, Badge, Button, Input, Modal } from '../../components/ui/Primitives';
import { cn, formatTime } from '../../utils/helpers';

const QUICK_EMOJIS = ['👍', '❤️', '🎉', '🔥', '🚀', '✨'];

export const ChatPage: React.FC = () => {
  const {
    channels,
    messages,
    employees,
    role,
    currentUserId,
    typingChannelId,
    typingUserName,
    markChannelRead,
    sendChatMessage,
    toggleReaction,
    votePoll,
    addThreadReply,
    togglePinMessage,
    deleteChatMessage,
    createDirectMessage,
  } = useAppStore();

  const [activeChannelId, setActiveChannelId] = useState('ch-general');
  const [draft, setDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPinned, setShowPinned] = useState(false);
  const [threadMessageId, setThreadMessageId] = useState<string | null>(null);
  const [threadDraft, setThreadDraft] = useState('');
  const [emojiPickerFor, setEmojiPickerFor] = useState<string | null>(null);
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachment | null>(null);
  const [pollOpen, setPollOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['Option A', 'Option B', 'Option C']);
  const [newDmOpen, setNewDmOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const activeChannel = channels.find((c) => c.id === activeChannelId) ?? channels[0];
  const publicChannels = channels.filter((c) => c.type === 'channel');
  const dmChannels = channels.filter((c) => c.type === 'dm');
  const canPost = !activeChannel.hrOnlyPost || role === 'hr';

  const channelMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (m.channelId !== activeChannel.id) return false;
      if (!q) return true;
      return m.text.toLowerCase().includes(q);
    });
  }, [messages, activeChannel.id, searchQuery]);

  const pinnedMessages = useMemo(
    () => messages.filter((m) => m.channelId === activeChannel.id && m.pinned && !m.deleted),
    [messages, activeChannel.id]
  );

  const activeThread = useMemo(
    () => messages.find((m) => m.id === threadMessageId) ?? null,
    [messages, threadMessageId]
  );

  // @mentions autocomplete
  const mentionQuery = useMemo(() => {
    const match = draft.match(/@([a-zA-Z]*)$/);
    return match ? match[1].toLowerCase() : null;
  }, [draft]);

  const mentionMatches = useMemo(() => {
    if (mentionQuery === null) return [];
    return employees
      .filter((e) => `${e.firstName} ${e.lastName}`.toLowerCase().includes(mentionQuery))
      .slice(0, 5);
  }, [mentionQuery, employees]);

  useEffect(() => {
    markChannelRead(activeChannel.id);
  }, [activeChannel.id, markChannelRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages.length, typingChannelId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPost) return;
    if (!draft.trim() && !pendingAttachment) return;
    sendChatMessage(activeChannel.id, draft.trim() || `Shared ${pendingAttachment?.name}`, {
      attachments: pendingAttachment ? [pendingAttachment] : undefined,
    });
    setDraft('');
    setPendingAttachment(null);
  };

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!pollQuestion.trim() || cleaned.length < 2) return;
    sendChatMessage(activeChannel.id, `📊 Poll: ${pollQuestion.trim()}`, {
      poll: {
        question: pollQuestion.trim(),
        options: cleaned.map((text, idx) => ({ id: `opt-${Date.now()}-${idx}`, text, votes: [] })),
      },
    });
    setPollOpen(false);
    setPollQuestion('');
    setPollOptions(['Option A', 'Option B', 'Option C']);
  };

  const renderMessageText = (text: string) => {
    const parts = text.split(/(@[A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/g);
    return parts.map((part, idx) =>
      part.startsWith('@') ? (
        <span key={idx} className="rounded-md bg-brand-50 px-1 py-0.5 font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
          {part}
        </span>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  const renderMessage = (msg: ChatMessage) => {
    const sender = employees.find((e) => e.id === msg.senderId);
    const totalVotes = msg.poll ? msg.poll.options.reduce((s, o) => s + o.votes.length, 0) : 0;

    return (
      <div
        key={msg.id}
        className={cn(
          'group relative flex gap-3 rounded-2xl px-3.5 py-2.5 transition-colors hover:bg-surface-muted/50',
          msg.pinned && !msg.deleted && 'bg-amber-50/40 border border-amber-200/60 dark:bg-amber-500/5 dark:border-amber-500/20'
        )}
      >
        <Avatar
          firstName={sender?.firstName ?? 'P'}
          lastName={sender?.lastName ?? 'H'}
          color={sender?.avatarColor ?? '#4f46e5'}
          size="sm"
          status={sender?.onlineStatus}
          className="mt-0.5"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-ink">{sender ? `${sender.firstName} ${sender.lastName}` : 'Member'}</span>
            {sender?.portalRole === 'hr' && <Badge tone="brand">HR</Badge>}
            <span className="text-[10px] text-ink-muted">{formatTime(msg.createdAt)}</span>
            {msg.pinned && !msg.deleted && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                <Pin className="h-3 w-3" /> Pinned
              </span>
            )}
          </div>

          <p className={cn('mt-1 text-sm leading-relaxed break-words', msg.deleted ? 'italic text-ink-muted' : 'text-ink')}>
            {renderMessageText(msg.text)}
          </p>

          {/* Attachments */}
          {msg.attachments && !msg.deleted && (
            <div className="mt-2 flex flex-wrap gap-2">
              {msg.attachments.map((att, i) => (
                <div key={i} className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs">
                  <Paperclip className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                  <span className="font-semibold text-ink">{att.name}</span>
                  <span className="text-ink-muted">{att.size}</span>
                </div>
              ))}
            </div>
          )}

          {/* Poll */}
          {msg.poll && !msg.deleted && (
            <div className="mt-2.5 max-w-md rounded-2xl border border-line bg-surface p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <BarChart3 className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                {msg.poll.question}
              </div>
              {msg.poll.options.map((opt) => {
                const pct = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
                const voted = opt.votes.includes(currentUserId);
                return (
                  <button
                    key={opt.id}
                    onClick={() => votePoll(msg.id, opt.id)}
                    className={cn(
                      'relative w-full overflow-hidden rounded-xl border px-3 py-2 text-left text-xs transition-colors',
                      voted ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-line hover:border-line-strong'
                    )}
                  >
                    <div
                      style={{ width: `${pct}%` }}
                      className="absolute inset-y-0 left-0 bg-brand-500/15 transition-all duration-300"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink">{voted ? '✓ ' : ''}{opt.text}</span>
                      <span className="tabular-nums font-bold text-ink-secondary">{opt.votes.length} ({pct}%)</span>
                    </div>
                  </button>
                );
              })}
              <p className="text-[10px] text-ink-muted">{totalVotes} total vote(s)</p>
            </div>
          )}

          {/* Reactions + thread count */}
          {!msg.deleted && (
            <div className="mt-2 flex items-center gap-1.5 flex-wrap">
              {msg.reactions.map((r) => {
                const active = r.userIds.includes(currentUserId);
                return (
                  <button
                    key={r.emoji}
                    onClick={() => toggleReaction(msg.id, r.emoji)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors',
                      active
                        ? 'border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-500/40 dark:bg-brand-500/20 dark:text-brand-300'
                        : 'border-line bg-surface text-ink-secondary hover:bg-surface-muted'
                    )}
                  >
                    <span>{r.emoji}</span>
                    <span className="tabular-nums text-[11px] font-semibold">{r.userIds.length}</span>
                  </button>
                );
              })}

              {msg.replies.length > 0 && (
                <button
                  onClick={() => setThreadMessageId(msg.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/15"
                >
                  <MessageSquare className="h-3 w-3" /> {msg.replies.length} {msg.replies.length === 1 ? 'reply' : 'replies'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Hover action toolbar */}
        {!msg.deleted && (
          <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity absolute right-3 top-2 flex items-center gap-0.5 rounded-xl border border-line bg-surface p-0.5 shadow-soft">
            <div className="relative">
              <button
                onClick={() => setEmojiPickerFor(emojiPickerFor === msg.id ? null : msg.id)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
                title="Add reaction"
              >
                <Smile className="h-3.5 w-3.5" />
              </button>
              {emojiPickerFor === msg.id && (
                <div className="absolute right-0 bottom-8 z-30 flex gap-1 rounded-xl border border-line bg-surface p-1.5 shadow-elevated">
                  {QUICK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      onClick={() => { toggleReaction(msg.id, em); setEmojiPickerFor(null); }}
                      className="rounded-lg px-1.5 py-1 text-sm hover:bg-surface-muted"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => setThreadMessageId(msg.id)}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
              title="Reply in thread"
            >
              <MessageSquare className="h-3.5 w-3.5" />
            </button>
            {role === 'hr' && (
              <>
                <button
                  onClick={() => togglePinMessage(msg.id)}
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-amber-600"
                  title={msg.pinned ? 'Unpin' : 'Pin message'}
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteChatMessage(msg.id)}
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15"
                  title="Moderate / remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="card-surface overflow-hidden flex flex-col md:flex-row h-[calc(100vh-9.5rem)] min-h-[540px]">
      {/* Channel Sidebar */}
      <div className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-line bg-surface-muted/35 flex flex-col max-h-48 md:max-h-none">
        <div className="p-4 border-b border-line flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-ink">Community</h2>
            <p className="text-[11px] text-ink-muted">{employees.filter((e) => e.onlineStatus === 'online').length} online now</p>
          </div>
          {role === 'hr' && <Badge tone="brand"><Shield className="h-3 w-3" /> Mod</Badge>}
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
          <div>
            <div className="px-2.5 mb-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">Channels</div>
            <div className="space-y-0.5">
              {publicChannels.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => { setActiveChannelId(ch.id); setThreadMessageId(null); }}
                  className={cn(
                    'w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors',
                    activeChannel.id === ch.id
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 font-semibold'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  )}
                >
                  {ch.hrOnlyPost ? <Lock className="h-3.5 w-3.5 shrink-0" /> : <Hash className="h-3.5 w-3.5 shrink-0" />}
                  <span className="truncate flex-1 text-left">{ch.name}</span>
                  {ch.unreadCount > 0 && (
                    <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">{ch.unreadCount}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="px-2.5 mb-1 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Direct Messages</span>
              <button onClick={() => setNewDmOpen(true)} className="rounded p-0.5 text-ink-muted hover:text-ink" title="New DM">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-0.5">
              {dmChannels.map((dm) => {
                const otherId = dm.memberIds.find((id) => id !== currentUserId) ?? dm.memberIds[0];
                const other = employees.find((e) => e.id === otherId);
                return (
                  <button
                    key={dm.id}
                    onClick={() => { setActiveChannelId(dm.id); setThreadMessageId(null); }}
                    className={cn(
                      'w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors',
                      activeChannel.id === dm.id
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 font-semibold'
                        : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                    )}
                  >
                    <Avatar
                      firstName={other?.firstName ?? dm.name[0]}
                      lastName={other?.lastName ?? ''}
                      color={other?.avatarColor ?? '#4f46e5'}
                      size="xs"
                      status={other?.onlineStatus ?? 'online'}
                    />
                    <span className="truncate flex-1 text-left">{dm.name}</span>
                    {dm.unreadCount > 0 && (
                      <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">{dm.unreadCount}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Message Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {activeChannel.type === 'channel' ? (
                <Hash className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
              )}
              <h3 className="font-display text-sm font-bold text-ink truncate">{activeChannel.name}</h3>
              {activeChannel.hrOnlyPost && <Badge tone="warning">HR Post Only</Badge>}
            </div>
            {activeChannel.description && <p className="text-[11px] text-ink-muted truncate">{activeChannel.description}</p>}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-ink-muted" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages..."
                className="w-44 rounded-xl border border-line bg-surface-muted/60 pl-8 pr-2.5 py-1.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
              />
            </div>
            <button
              onClick={() => setShowPinned((p) => !p)}
              className={cn(
                'inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                showPinned ? 'border-amber-300 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' : 'border-line text-ink-secondary hover:bg-surface-muted'
              )}
            >
              <Pin className="h-3.5 w-3.5" /> {pinnedMessages.length}
            </button>
          </div>
        </div>

        {/* Pinned Drawer Bar */}
        {showPinned && (
          <div className="border-b border-line bg-amber-50/50 dark:bg-amber-500/10 px-4 py-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">Pinned Messages</div>
            {pinnedMessages.length === 0 ? (
              <p className="text-xs text-ink-muted">No pinned messages in this channel.</p>
            ) : (
              pinnedMessages.map((pm) => (
                <p key={pm.id} className="text-xs text-ink truncate">📌 {pm.text}</p>
              ))
            )}
          </div>
        )}

        {/* Messages list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
          {channelMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <MessageSquare className="h-8 w-8 text-ink-muted mb-2" />
              <p className="text-sm font-semibold text-ink">No messages found</p>
              <p className="text-xs text-ink-muted">Start the conversation or clear your search filter.</p>
            </div>
          ) : (
            channelMessages.map(renderMessage)
          )}
          {typingChannelId === activeChannel.id && typingUserName && (
            <div className="px-4 py-1 text-xs text-ink-muted flex items-center gap-2">
              <span className="inline-flex gap-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-bounce [animation-delay:0.15s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-bounce [animation-delay:0.3s]" />
              </span>
              <span>{typingUserName} is typing...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Composer */}
        <div className="border-t border-line p-3 bg-surface">
          {!canPost ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-muted/60 px-4 py-3 text-xs text-ink-secondary">
              <Lock className="h-4 w-4 text-amber-500" />
              Only HR Admins can post in <strong>#announcements</strong>. Switch to HR View to publish updates.
            </div>
          ) : (
            <form onSubmit={handleSend} className="relative space-y-2">
              {/* @Mentions dropdown */}
              {mentionMatches.length > 0 && (
                <div className="absolute bottom-full left-0 mb-2 z-30 w-64 rounded-2xl border border-line bg-surface shadow-elevated p-1.5">
                  {mentionMatches.map((emp) => (
                    <button
                      type="button"
                      key={emp.id}
                      onClick={() => setDraft((d) => d.replace(/@([a-zA-Z]*)$/, `@${emp.firstName} ${emp.lastName} `))}
                      className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs hover:bg-surface-muted"
                    >
                      <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="xs" />
                      <span className="font-semibold text-ink">{emp.firstName} {emp.lastName}</span>
                    </button>
                  ))}
                </div>
              )}

              {pendingAttachment && (
                <div className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>{pendingAttachment.name}</span>
                  <button type="button" onClick={() => setPendingAttachment(null)}><X className="h-3 w-3" /></button>
                </div>
              )}

              <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface-muted/50 px-2 py-1.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
                <button
                  type="button"
                  onClick={() => setPendingAttachment({ name: `PeopleHub_Notes_${Math.floor(Math.random() * 99)}.pdf`, size: '420 KB', type: 'pdf' })}
                  className="rounded-xl p-2 text-ink-muted hover:bg-surface hover:text-ink"
                  title="Attach file"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPollOpen(true)}
                  className="rounded-xl p-2 text-ink-muted hover:bg-surface hover:text-ink"
                  title="Create poll"
                >
                  <BarChart3 className="h-4 w-4" />
                </button>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeChannel.type === 'channel' ? '#' : ''}${activeChannel.name} (type @ to mention)...`}
                  className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none px-1"
                />
                <Button type="submit" size="sm" variant="gradient">
                  <Send className="h-3.5 w-3.5" /> Send
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Thread Sidebar */}
      <AnimatePresence>
        {activeThread && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="hidden lg:flex flex-col border-l border-line bg-surface-muted/25 overflow-hidden shrink-0"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h4 className="font-display text-sm font-bold text-ink">Thread</h4>
              <button onClick={() => setThreadMessageId(null)} className="rounded-lg p-1 hover:bg-surface-muted">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="rounded-2xl border border-line bg-surface p-3">
                <p className="text-xs font-bold text-ink">{employees.find((e) => e.id === activeThread.senderId)?.firstName}</p>
                <p className="mt-1 text-xs text-ink-secondary">{activeThread.text}</p>
              </div>
              <div className="space-y-3 border-t border-line pt-3">
                {activeThread.replies.map((r) => {
                  const repUser = employees.find((e) => e.id === r.senderId);
                  return (
                    <div key={r.id} className="flex gap-2.5">
                      <Avatar firstName={repUser?.firstName ?? 'P'} lastName={repUser?.lastName ?? 'H'} color={repUser?.avatarColor} size="xs" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-ink">{repUser?.firstName}</span>
                          <span className="text-[10px] text-ink-muted">{formatTime(r.createdAt)}</span>
                        </div>
                        <p className="text-xs text-ink-secondary mt-0.5">{r.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!threadDraft.trim()) return;
                addThreadReply(activeThread.id, threadDraft.trim());
                setThreadDraft('');
              }}
              className="border-t border-line p-3 flex gap-2"
            >
              <input
                value={threadDraft}
                onChange={(e) => setThreadDraft(e.target.value)}
                placeholder="Reply in thread..."
                className="flex-1 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
              />
              <Button size="sm" type="submit"><Send className="h-3.5 w-3.5" /></Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Poll Modal */}
      <Modal open={pollOpen} onClose={() => setPollOpen(false)} title="Create a Poll" size="sm">
        <form onSubmit={handleCreatePoll} className="space-y-3">
          <Input label="Question" value={pollQuestion} onChange={(e) => setPollQuestion(e.target.value)} placeholder="Ask the team something..." />
          {pollOptions.map((opt, idx) => (
            <Input
              key={idx}
              label={`Option ${idx + 1}`}
              value={opt}
              onChange={(e) => setPollOptions(pollOptions.map((o, i) => (i === idx ? e.target.value : o)))}
            />
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPollOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">Post Poll</Button>
          </div>
        </form>
      </Modal>

      {/* New DM Modal */}
      <Modal open={newDmOpen} onClose={() => setNewDmOpen(false)} title="Start Direct Message" size="sm">
        <div className="max-h-72 overflow-y-auto space-y-1">
          {employees.filter((e) => e.id !== currentUserId).slice(0, 15).map((emp) => (
            <button
              key={emp.id}
              onClick={() => {
                const dmId = createDirectMessage(emp.id);
                setActiveChannelId(dmId);
                setNewDmOpen(false);
              }}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-surface-muted transition-colors"
            >
              <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" status={emp.onlineStatus} />
              <div>
                <div className="text-xs font-bold text-ink">{emp.firstName} {emp.lastName}</div>
                <div className="text-[11px] text-ink-muted">{emp.roleTitle}</div>
              </div>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};
