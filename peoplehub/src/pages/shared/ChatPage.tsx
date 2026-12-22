import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BarChart3,
  Hash,
  Lock,
  MessageSquare,
  PanelRight,
  Paperclip,
  Pin,
  Plus,
  Search,
  Send,
  Shield,
  Smile,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { ChatAttachment, ChatChannel, ChatMessage } from '../../types';
import { Avatar, Badge, Button, Input, Modal } from '../../components/ui/Primitives';
import { cn, formatDate, formatTime } from '../../utils/helpers';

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
  const [mobileScreen, setMobileScreen] = useState<'list' | 'chat'>('list');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [threadMessageId, setThreadMessageId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [threadDraft, setThreadDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [emojiPickerFor, setEmojiPickerFor] = useState<string | null>(null);
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachment | null>(null);
  const [pollOpen, setPollOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['Option A', 'Option B', 'Option C']);
  const [newDmOpen, setNewDmOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const publicChannels = channels.filter((c) => c.type === 'channel');
  const dmChannels = useMemo(() => {
    const seenPartners = new Set<string>();
    return channels.filter((c) => {
      if (c.type !== 'dm') return false;
      if (!c.memberIds.includes(currentUserId)) return false;
      const otherId = c.memberIds.find((id) => id !== currentUserId);
      if (!otherId || seenPartners.has(otherId)) return false;
      seenPartners.add(otherId);
      return true;
    });
  }, [channels, currentUserId]);

  const resolveDmPartner = (ch: ChatChannel) => {
    const otherId = ch.memberIds.find((id) => id !== currentUserId);
    return employees.find((e) => e.id === otherId);
  };

  const activeChannel = channels.find((c) => c.id === activeChannelId) ?? publicChannels[0] ?? channels[0];
  const activeDmPartner = activeChannel?.type === 'dm' ? resolveDmPartner(activeChannel) : undefined;
  const activeTitle = activeChannel?.type === 'dm'
    ? (activeDmPartner ? `${activeDmPartner.firstName} ${activeDmPartner.lastName}` : 'Direct message')
    : activeChannel?.name;

  const canPost = !activeChannel.hrOnlyPost || role === 'hr';

  const channelMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (m.channelId !== activeChannel.id) return false;
      if (!q) return true;
      return m.text.toLowerCase().includes(q);
    });
  }, [messages, activeChannel.id, searchQuery]);

  // Group messages by day -> consecutive sender
  const groupedByDay = useMemo(() => {
    const days: { dayKey: string; label: string; groups: { senderId: string; items: ChatMessage[] }[] }[] = [];
    channelMessages.forEach((msg) => {
      const dayKey = msg.createdAt.slice(0, 10);
      const label = formatDate(dayKey, { weekday: 'short', month: 'short', day: 'numeric' });
      let dayBucket = days[days.length - 1];
      if (!dayBucket || dayBucket.dayKey !== dayKey) {
        dayBucket = { dayKey, label, groups: [] };
        days.push(dayBucket);
      }
      const prevGroup = dayBucket.groups[dayBucket.groups.length - 1];
      if (prevGroup && prevGroup.senderId === msg.senderId && !msg.deleted) {
        prevGroup.items.push(msg);
      } else {
        dayBucket.groups.push({ senderId: msg.senderId, items: [msg] });
      }
    });
    return days;
  }, [channelMessages]);

  const pinnedMessages = useMemo(
    () => messages.filter((m) => m.channelId === activeChannel.id && m.pinned && !m.deleted),
    [messages, activeChannel.id]
  );

  const activeThread = useMemo(
    () => messages.find((m) => m.id === threadMessageId) ?? null,
    [messages, threadMessageId]
  );

  const mentionQuery = useMemo(() => {
    const match = draft.match(/@([a-zA-Z]*)$/);
    return match ? match[1].toLowerCase() : null;
  }, [draft]);

  const mentionMatches = useMemo(() => {
    if (mentionQuery === null) return [];
    return employees
      .filter((e) => e.id !== currentUserId && `${e.firstName} ${e.lastName}`.toLowerCase().includes(mentionQuery))
      .slice(0, 5);
  }, [mentionQuery, employees, currentUserId]);

  useEffect(() => {
    markChannelRead(activeChannel.id);
  }, [activeChannel.id, markChannelRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages.length, typingChannelId]);

  const openChannel = (id: string) => {
    setActiveChannelId(id);
    setThreadMessageId(null);
    setMobileScreen('chat');
  };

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
    sendChatMessage(activeChannel.id, `Poll: ${pollQuestion.trim()}`, {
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
        <span key={idx} className="rounded-[4px] bg-marigold-soft px-1 py-0.5 font-semibold text-marigold-ink">
          {part}
        </span>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  const rightPanelOpen = Boolean(activeThread) || detailsOpen;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] w-full overflow-hidden bg-surface border-t border-transparent lg:border-t-0 pb-14 lg:pb-0">
      {/* Left Channels Rail — full screen on mobile when mobileScreen === 'list' */}
      <aside
        className={cn(
          'w-full md:w-64 lg:w-68 shrink-0 border-r border-line bg-canvas/55 flex flex-col',
          mobileScreen === 'chat' && 'hidden md:flex'
        )}
      >
        <div className="h-14 px-4 border-b border-line flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display text-sm font-bold text-ink">Community chat</h2>
            <p className="text-[11px] text-ink-muted">{employees.filter((e) => e.onlineStatus === 'online').length} online</p>
          </div>
          {role === 'hr' && <Badge tone="brand"><Shield className="h-3 w-3" /> Mod</Badge>}
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
          <div>
            <div className="px-2.5 mb-1.5 text-[11px] font-medium text-ink-muted">Channels</div>
            <div className="space-y-0.5">
              {publicChannels.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => openChannel(ch.id)}
                  className={cn(
                    'w-full flex items-center gap-2 rounded-control px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                    activeChannel.id === ch.id
                      ? 'bg-evergreen text-white'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  )}
                >
                  {ch.hrOnlyPost ? (
                    <Lock className={cn('h-3.5 w-3.5 shrink-0', activeChannel.id === ch.id ? 'text-marigold' : 'text-ink-muted')} />
                  ) : (
                    <Hash className={cn('h-3.5 w-3.5 shrink-0', activeChannel.id === ch.id ? 'text-marigold' : 'text-ink-muted')} />
                  )}
                  <span className="truncate flex-1 text-left">{ch.name}</span>
                  {ch.unreadCount > 0 && (
                    <span className="rounded-full bg-marigold px-1.5 py-0.5 text-[10px] font-semibold text-[#15211E] leading-none tabular-nums">
                      {ch.unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="px-2.5 mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">Direct messages</span>
              <button onClick={() => setNewDmOpen(true)} className="rounded-control p-0.5 text-ink-muted hover:bg-surface-muted hover:text-ink" title="New message">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-0.5">
              {dmChannels.map((dm) => {
                const other = resolveDmPartner(dm);
                if (!other) return null;
                return (
                  <button
                    key={dm.id}
                    onClick={() => openChannel(dm.id)}
                    className={cn(
                      'w-full flex items-center gap-2.5 rounded-control px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                      activeChannel.id === dm.id
                        ? 'bg-evergreen text-white'
                        : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                    )}
                  >
                    <Avatar firstName={other.firstName} lastName={other.lastName} color={other.avatarColor} size="xs" status={other.onlineStatus} />
                    <span className="truncate flex-1 text-left">{other.firstName} {other.lastName}</span>
                    {dm.unreadCount > 0 && (
                      <span className="rounded-full bg-marigold px-1.5 py-0.5 text-[10px] font-semibold text-[#15211E] leading-none tabular-nums">
                        {dm.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* Center Conversation Pane — full screen on mobile when mobileScreen === 'chat' */}
      <section
        className={cn(
          'flex-1 flex flex-col min-w-0 bg-surface',
          mobileScreen === 'list' && 'hidden md:flex'
        )}
      >
        <div className="h-14 border-b border-line px-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileScreen('list')}
              aria-label="Back to channels"
              className="md:hidden rounded-control p-1.5 -ml-1 text-ink-secondary hover:bg-surface-muted"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            {activeChannel.type === 'channel' ? (
              <Hash className="h-4 w-4 text-evergreen dark:text-marigold shrink-0" />
            ) : activeDmPartner ? (
              <Avatar firstName={activeDmPartner.firstName} lastName={activeDmPartner.lastName} color={activeDmPartner.avatarColor} size="xs" status={activeDmPartner.onlineStatus} />
            ) : null}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-bold text-ink truncate">{activeTitle}</h3>
                {activeChannel.hrOnlyPost && <Badge tone="warning">HR post only</Badge>}
              </div>
              {activeChannel.description && (
                <p className="hidden sm:block text-[11px] text-ink-muted truncate">{activeChannel.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-40 control-input pl-8 pr-2.5 py-1 text-xs"
              />
            </div>
            <button
              onClick={() => { setThreadMessageId(null); setDetailsOpen((d) => !d); }}
              className={cn(
                'rounded-control border p-1.5 transition-colors',
                detailsOpen ? 'border-evergreen bg-evergreen-soft text-evergreen' : 'border-line text-ink-secondary hover:bg-surface-muted'
              )}
              title="Channel details & pins"
            >
              <PanelRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Grouped Message Feed */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {groupedByDay.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <MessageSquare className="h-7 w-7 text-ink-muted mb-2" />
              <p className="text-sm font-semibold text-ink">No messages yet</p>
              <p className="text-xs text-ink-muted mt-0.5">Start the conversation or clear your search.</p>
            </div>
          ) : (
            groupedByDay.map((day) => (
              <div key={day.dayKey} className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-line" />
                  <span className="rounded-full border border-line bg-canvas px-3 py-0.5 text-[11px] font-medium text-ink-secondary">
                    {day.label}
                  </span>
                  <div className="h-px flex-1 bg-line" />
                </div>

                <div className="space-y-4">
                  {day.groups.map((grp, gIdx) => {
                    const sender = employees.find((e) => e.id === grp.senderId);
                    const first = grp.items[0];
                    return (
                      <div key={`${grp.senderId}-${gIdx}`} className="flex gap-3">
                        <Avatar
                          firstName={sender?.firstName ?? 'P'}
                          lastName={sender?.lastName ?? 'H'}
                          color={sender?.avatarColor}
                          size="sm"
                          status={sender?.onlineStatus}
                          className="mt-0.5"
                        />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[13px] font-semibold text-ink">
                              {sender ? `${sender.firstName} ${sender.lastName}` : 'Member'}
                            </span>
                            {sender?.portalRole === 'hr' && <Badge tone="brand">HR</Badge>}
                            <span className="text-[11px] text-ink-muted tabular-nums">{formatTime(first.createdAt)}</span>
                          </div>

                          <div className="space-y-1">
                            {grp.items.map((msg) => {
                              const totalVotes = msg.poll ? msg.poll.options.reduce((s, o) => s + o.votes.length, 0) : 0;
                              return (
                                <div
                                  key={msg.id}
                                  className={cn(
                                    'group relative rounded-control px-2.5 py-1.5 -mx-2.5 hover:bg-canvas/70 transition-colors',
                                    msg.pinned && !msg.deleted && 'bg-marigold-soft/45 border border-marigold/40'
                                  )}
                                >
                                  <p className={cn('text-sm leading-relaxed break-words', msg.deleted ? 'italic text-ink-muted' : 'text-ink')}>
                                    {renderMessageText(msg.text)}
                                  </p>

                                  {msg.attachments && !msg.deleted && (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                      {msg.attachments.map((att, i) => (
                                        <div key={i} className="inline-flex items-center gap-2 rounded-control border border-line bg-canvas px-3 py-1.5 text-xs">
                                          <Paperclip className="h-3.5 w-3.5 text-evergreen dark:text-marigold" />
                                          <span className="font-medium text-ink">{att.name}</span>
                                          <span className="text-ink-muted">{att.size}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {msg.poll && !msg.deleted && (
                                    <div className="mt-2 max-w-md rounded-panel border border-line bg-canvas/50 p-3 space-y-2">
                                      <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                                        <BarChart3 className="h-3.5 w-3.5 text-evergreen dark:text-marigold" />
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
                                              'relative w-full overflow-hidden rounded-control border px-3 py-1.5 text-left text-xs transition-colors',
                                              voted ? 'border-evergreen bg-evergreen-soft/50' : 'border-line bg-surface hover:border-line-strong'
                                            )}
                                          >
                                            <div style={{ width: `${pct}%` }} className="absolute inset-y-0 left-0 bg-evergreen/15 transition-all duration-300" />
                                            <div className="relative z-10 flex items-center justify-between gap-2">
                                              <span className="font-medium text-ink">{opt.text}</span>
                                              <span className="tabular-nums font-semibold text-ink-secondary">{opt.votes.length} ({pct}%)</span>
                                            </div>
                                          </button>
                                        );
                                      })}
                                      <p className="text-[11px] text-ink-muted">{totalVotes} total votes</p>
                                    </div>
                                  )}

                                  {!msg.deleted && (msg.reactions.length > 0 || msg.replies.length > 0) && (
                                    <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                                      {msg.reactions.map((r) => {
                                        const active = r.userIds.includes(currentUserId);
                                        return (
                                          <button
                                            key={r.emoji}
                                            onClick={() => toggleReaction(msg.id, r.emoji)}
                                            className={cn(
                                              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors',
                                              active ? 'border-marigold bg-marigold-soft text-marigold-ink' : 'border-line bg-surface text-ink-secondary hover:bg-surface-muted'
                                            )}
                                          >
                                            <span>{r.emoji}</span>
                                            <span className="tabular-nums text-[11px] font-semibold">{r.userIds.length}</span>
                                          </button>
                                        );
                                      })}
                                      {msg.replies.length > 0 && (
                                        <button
                                          onClick={() => { setDetailsOpen(false); setThreadMessageId(msg.id); }}
                                          className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-evergreen hover:bg-evergreen-soft dark:text-marigold"
                                        >
                                          <MessageSquare className="h-3 w-3" />
                                          {msg.replies.length} {msg.replies.length === 1 ? 'reply' : 'replies'}
                                        </button>
                                      )}
                                    </div>
                                  )}

                                  {!msg.deleted && (
                                    <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity absolute right-1 -top-3 flex items-center gap-0.5 rounded-control border border-line bg-surface p-0.5 shadow-menu">
                                      <div className="relative">
                                        <button onClick={() => setEmojiPickerFor(emojiPickerFor === msg.id ? null : msg.id)} className="rounded-[4px] p-1 text-ink-muted hover:bg-surface-muted hover:text-ink" title="React">
                                          <Smile className="h-3.5 w-3.5" />
                                        </button>
                                        {emojiPickerFor === msg.id && (
                                          <div className="absolute right-0 bottom-8 z-30 flex gap-1 rounded-control border border-line bg-surface p-1 shadow-menu">
                                            {QUICK_EMOJIS.map((em) => (
                                              <button key={em} onClick={() => { toggleReaction(msg.id, em); setEmojiPickerFor(null); }} className="rounded-[4px] px-1.5 py-0.5 text-sm hover:bg-surface-muted">
                                                {em}
                                              </button>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                      <button onClick={() => { setDetailsOpen(false); setThreadMessageId(msg.id); }} className="rounded-[4px] p-1 text-ink-muted hover:bg-surface-muted hover:text-ink" title="Reply in thread">
                                        <MessageSquare className="h-3.5 w-3.5" />
                                      </button>
                                      {role === 'hr' && (
                                        <>
                                          <button onClick={() => togglePinMessage(msg.id)} className="rounded-[4px] p-1 text-ink-muted hover:bg-surface-muted hover:text-marigold-ink" title="Pin">
                                            <Pin className="h-3.5 w-3.5" />
                                          </button>
                                          <button onClick={() => deleteChatMessage(msg.id)} className="rounded-[4px] p-1 text-ink-muted hover:bg-coral-soft hover:text-coral-ink" title="Remove message">
                                            <Trash2 className="h-3.5 w-3.5" />
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}

          {typingChannelId === activeChannel.id && typingUserName && (
            <div className="text-xs text-ink-muted flex items-center gap-2">
              <span className="inline-flex gap-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-evergreen animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-evergreen animate-bounce [animation-delay:0.15s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-evergreen animate-bounce [animation-delay:0.3s]" />
              </span>
              <span>{typingUserName} is typing...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Composer */}
        <div className="border-t border-line p-3 bg-surface shrink-0">
          {!canPost ? (
            <div className="flex items-center justify-center gap-2 rounded-control border border-line bg-canvas px-4 py-2.5 text-xs text-ink-secondary">
              <Lock className="h-3.5 w-3.5 text-marigold-ink" />
              Only HR admins can post in <strong>#announcements</strong>.
            </div>
          ) : (
            <form onSubmit={handleSend} className="relative space-y-2">
              {mentionMatches.length > 0 && (
                <div className="absolute bottom-full left-0 mb-2 z-30 w-64 rounded-panel border border-line bg-surface shadow-menu p-1.5">
                  {mentionMatches.map((emp) => (
                    <button
                      type="button"
                      key={emp.id}
                      onClick={() => setDraft((d) => d.replace(/@([a-zA-Z]*)$/, `@${emp.firstName} ${emp.lastName} `))}
                      className="w-full flex items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-xs hover:bg-surface-muted"
                    >
                      <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="xs" />
                      <span className="font-medium text-ink">{emp.firstName} {emp.lastName}</span>
                    </button>
                  ))}
                </div>
              )}

              {pendingAttachment && (
                <div className="inline-flex items-center gap-2 rounded-control border border-line bg-evergreen-soft px-2.5 py-1 text-xs text-evergreen">
                  <Paperclip className="h-3 w-3" />
                  <span>{pendingAttachment.name}</span>
                  <button type="button" onClick={() => setPendingAttachment(null)}><X className="h-3 w-3" /></button>
                </div>
              )}

              <div className="flex items-center gap-2 rounded-control border border-line bg-canvas/50 px-2 py-1.5 focus-within:border-evergreen focus-within:ring-2 focus-within:ring-marigold/35">
                <button
                  type="button"
                  onClick={() => setPendingAttachment({ name: `Notes_${Math.floor(Math.random() * 99)}.pdf`, size: '420 KB', type: 'pdf' })}
                  className="rounded-[4px] p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
                  title="Attach file"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setPollOpen(true)} className="rounded-[4px] p-1.5 text-ink-muted hover:bg-surface hover:text-ink" title="Create poll">
                  <BarChart3 className="h-4 w-4" />
                </button>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeChannel.type === 'channel' ? '#' : ''}${activeTitle}...`}
                  className="flex-1 min-w-0 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none px-1"
                />
                <Button type="submit" size="sm" variant="primary">
                  <Send className="h-3.5 w-3.5" /> Send
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Collapsible Thread / Channel Details Panel */}
      <AnimatePresence>
        {rightPanelOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 312, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="hidden lg:flex flex-col border-l border-line bg-canvas/40 overflow-hidden shrink-0"
          >
            <div className="h-14 flex items-center justify-between border-b border-line px-4 shrink-0">
              <h4 className="font-display text-sm font-bold text-ink">{activeThread ? 'Thread' : 'Details'}</h4>
              <button onClick={() => { setThreadMessageId(null); setDetailsOpen(false); }} className="rounded-control p-1 hover:bg-surface-muted text-ink-muted">
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeThread ? (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  <div className="rounded-control border border-line bg-surface p-3">
                    <p className="text-xs font-semibold text-ink">{employees.find((e) => e.id === activeThread.senderId)?.firstName}</p>
                    <p className="mt-1 text-xs text-ink-secondary leading-relaxed">{activeThread.text}</p>
                  </div>
                  <div className="space-y-3 border-t border-line pt-3">
                    {activeThread.replies.map((r) => {
                      const repUser = employees.find((e) => e.id === r.senderId);
                      return (
                        <div key={r.id} className="flex gap-2.5">
                          <Avatar firstName={repUser?.firstName ?? 'P'} lastName={repUser?.lastName ?? 'H'} color={repUser?.avatarColor} size="xs" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-ink">{repUser?.firstName}</span>
                              <span className="text-[11px] text-ink-muted">{formatTime(r.createdAt)}</span>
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
                  <input value={threadDraft} onChange={(e) => setThreadDraft(e.target.value)} placeholder="Reply in thread..." className="flex-1 min-w-0 control-input px-2.5 py-1.5 text-xs" />
                  <Button size="sm" type="submit"><Send className="h-3.5 w-3.5" /></Button>
                </form>
              </>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                <div>
                  <h5 className="text-xs font-medium text-ink-muted mb-2">About</h5>
                  <p className="text-xs text-ink-secondary leading-relaxed">{activeChannel.description ?? `Direct conversation with ${activeTitle}.`}</p>
                </div>
                <div>
                  <h5 className="text-xs font-medium text-ink-muted mb-2 flex items-center gap-1.5"><Pin className="h-3.5 w-3.5" /> Pinned ({pinnedMessages.length})</h5>
                  {pinnedMessages.length === 0 ? (
                    <p className="text-xs text-ink-muted">No pinned messages yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {pinnedMessages.map((pm) => (
                        <div key={pm.id} className="rounded-control border border-line bg-surface p-2.5 text-xs text-ink-secondary">{pm.text}</div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <h5 className="text-xs font-medium text-ink-muted mb-2 flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> Members ({activeChannel.memberIds.length})</h5>
                  <div className="space-y-1.5">
                    {activeChannel.memberIds.slice(0, 10).map((mid) => {
                      const m = employees.find((e) => e.id === mid);
                      if (!m) return null;
                      return (
                        <div key={mid} className="flex items-center gap-2 text-xs">
                          <Avatar firstName={m.firstName} lastName={m.lastName} color={m.avatarColor} size="xs" status={m.onlineStatus} />
                          <span className="truncate text-ink">{m.firstName} {m.lastName}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      <Modal open={pollOpen} onClose={() => setPollOpen(false)} title="Create a poll" size="sm">
        <form onSubmit={handleCreatePoll} className="space-y-3">
          <Input label="Question" value={pollQuestion} onChange={(e) => setPollQuestion(e.target.value)} placeholder="Ask the team something..." />
          {pollOptions.map((opt, idx) => (
            <Input key={idx} label={`Option ${idx + 1}`} value={opt} onChange={(e) => setPollOptions(pollOptions.map((o, i) => (i === idx ? e.target.value : o)))} />
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPollOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Post poll</Button>
          </div>
        </form>
      </Modal>

      <Modal open={newDmOpen} onClose={() => setNewDmOpen(false)} title="Start direct message" size="sm">
        <div className="max-h-72 overflow-y-auto space-y-1">
          {employees.filter((e) => e.id !== currentUserId).slice(0, 18).map((emp) => (
            <button
              key={emp.id}
              onClick={() => {
                const dmId = createDirectMessage(emp.id);
                openChannel(dmId);
                setNewDmOpen(false);
              }}
              className="w-full flex items-center gap-3 rounded-control px-3 py-2 text-left hover:bg-surface-muted transition-colors"
            >
              <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" status={emp.onlineStatus} />
              <div>
                <div className="text-xs font-semibold text-ink">{emp.firstName} {emp.lastName}</div>
                <div className="text-[11px] text-ink-muted">{emp.roleTitle}</div>
              </div>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};
