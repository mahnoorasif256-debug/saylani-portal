import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Hash, Send, Trash2, Search } from 'lucide-react';
import { CHAT_CHANNELS } from '../constants/portalOptions.js';
import { formatRelativeDate } from '../utils/matching.js';
import { getSocket } from '../services/socket.js';

export const ChatPage = ({
  messages,
  currentUser,
  typingUser,
  isLoading,
  onSendMessage,
  onDeleteMessage,
}) => {
  const [activeChannel, setActiveChannel] = useState(CHAT_CHANNELS[0].id);
  const [draft, setDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');

  const listEndRef = useRef(null);

  const activeChannelMeta =
    CHAT_CHANNELS.find((c) => c.id === activeChannel) || CHAT_CHANNELS[0];

  const channelMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((msg) => {
      if (msg.channel !== activeChannel) return false;
      if (!q) return true;
      return (
        msg.text.toLowerCase().includes(q) ||
        msg.senderName.toLowerCase().includes(q)
      );
    });
  }, [messages, activeChannel, searchQuery]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages.length, activeChannel]);

  const handleTyping = (value) => {
    setDraft(value);
    if (chatError) setChatError('');
    const socket = getSocket();
    if (socket && socket.connected && value.trim()) {
      socket.emit('chat:typing', {
        channel: activeChannel,
        userName: currentUser?.name || 'Member',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    setChatError('');
    try {
      await onSendMessage({
        channel: activeChannel,
        text: draft.trim(),
      });
      setDraft('');
    } catch (err) {
      setChatError(err.message || 'Could not send message. Please check your connection.');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    setChatError('');
    try {
      await onDeleteMessage(id);
    } catch (err) {
      setChatError(err.message || 'Could not delete message.');
    }
  };

  const canDelete = (msg) =>
    currentUser?.role === 'Admin' || msg.senderId === currentUser?.id;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <aside className="lg:col-span-4 xl:col-span-3 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">Campus Channels</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time Socket.io rooms for students and staff.
          </p>
        </div>

        <div className="flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
          {CHAT_CHANNELS.map((channel) => {
            const isActive = activeChannel === channel.id;
            const count = messages.filter((m) => m.channel === channel.id).length;

            return (
              <button
                key={channel.id}
                type="button"
                onClick={() => {
                  setActiveChannel(channel.id);
                  setChatError('');
                }}
                className={`text-left min-h-[44px] px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer shrink-0 lg:w-full ${
                  isActive
                    ? 'bg-[#0057a8] text-white border-[#0057a8]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap">
                    <Hash className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{channel.name}</span>
                  </span>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isActive ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <p
                  className={`hidden lg:block mt-1 text-xs line-clamp-1 ${
                    isActive ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {channel.description}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      <section className="lg:col-span-8 xl:col-span-9 bg-white rounded-xl border border-slate-200 flex flex-col h-[580px] sm:h-[620px] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-[#0057a8]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-slate-900">
                {activeChannelMeta.name}
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{activeChannelMeta.description}</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages..."
              aria-label="Search channel messages"
              className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/40">
          {isLoading && channelMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <p className="text-sm font-semibold text-slate-700">
                Loading messages for #{activeChannelMeta.name}...
              </p>
            </div>
          ) : channelMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <p className="text-sm font-semibold text-slate-700">
                No messages in #{activeChannelMeta.name} yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Send the first message below to start the conversation.
              </p>
            </div>
          ) : (
            channelMessages.map((msg) => {
              const isOwn = msg.senderId === currentUser?.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1 px-1">
                    <span className="font-semibold text-slate-700">
                      {isOwn ? 'You' : msg.senderName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        msg.senderRole === 'Admin' || msg.senderRole === 'Staff'
                          ? 'text-[#0057a8] font-medium'
                          : ''
                      }
                    >
                      {msg.senderRole}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatRelativeDate(msg.createdAt)}
                    </span>
                  </div>

                  <div
                    className={`group flex items-start gap-2 max-w-[85%] sm:max-w-[75%] ${
                      isOwn ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <div
                      className={`px-4 py-2.5 rounded-xl text-sm leading-relaxed break-words ${
                        isOwn
                          ? 'bg-[#0057a8] text-white'
                          : 'bg-white border border-slate-200 text-slate-800'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {canDelete(msg) && (
                      <button
                        type="button"
                        onClick={() => handleDelete(msg.id)}
                        aria-label="Delete message"
                        className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={listEndRef} />
        </div>

        {chatError && (
          <div className="px-5 py-2 text-xs text-rose-700 bg-rose-50 border-t border-rose-200 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{chatError}</span>
          </div>
        )}

        {typingUser && typingUser.channel === activeChannel && (
          <div className="px-5 py-1.5 text-xs text-[#0057a8] bg-white border-t border-slate-100">
            {typingUser.userName} is typing...
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-slate-200 bg-white flex items-center gap-2.5 shrink-0"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => handleTyping(e.target.value)}
            placeholder={`Message #${activeChannelMeta.name}...`}
            aria-label={`Message ${activeChannelMeta.name}`}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-[#66b032] hover:bg-[#549626] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
          </button>
        </form>
      </section>
    </div>
  );
};