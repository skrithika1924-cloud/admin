import { useState } from 'react';
import { toast } from 'sonner';
import {
  MessagesSquare,
  Mail,
  PhoneCall,
  Send,
  CheckCheck,
  User,
  ShoppingBag,
  Phone,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import { dataService } from '../../services/dataService';

export default function Communication() {
  const [tab, setTab] = useState('chat'); // chat | email | call
  const [conversations, setConversations] = useState(() =>
    dataService.getCollection('conversations')
  );
  const [emailLogs] = useState(() => dataService.getCollection('emailLogs'));
  const [callLogs] = useState(() => dataService.getCollection('callLogs'));
  const [activeId, setActiveId] = useState(conversations[0]?.id || null);
  const [draft, setDraft] = useState('');

  const activeChat = conversations.find((c) => c.id === activeId) || conversations[0];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeChat) return;
    const msg = {
      id: Date.now(),
      sender: 'agent',
      text: draft.trim(),
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered',
    };
    const updated = dataService.updateItem('conversations', activeChat.id, (c) => ({
      ...c,
      status: 'Active',
      lastMessage: msg.text,
      time: msg.time,
      messages: [...c.messages, msg],
    }));
    setConversations(updated);
    setDraft('');
    toast.success('Message delivered.');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Communication Hub"
        subtitle="Customer live chat, email support records, and call support logs in one place."
        breadcrumbs={[{ label: 'Support', to: '/support/dashboard' }, { label: 'Communication' }]}
      />

      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'chat', label: 'Customer Chat', icon: MessagesSquare },
          { id: 'email', label: 'Email Records', icon: Mail },
          { id: 'call', label: 'Call Logs', icon: PhoneCall },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                tab === item.id
                  ? 'bg-support text-white border-support shadow-sm'
                  : 'bg-white text-ink-secondary border-borderline hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'chat' && activeChat && (
        <div className="card-surface overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          {/* Conversations List */}
          <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-borderline divide-y divide-borderline">
            <div className="px-4 py-3 bg-slate-50 text-xs font-semibold text-ink-secondary uppercase tracking-wider">
              Active Conversations ({conversations.length})
            </div>
            {conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setActiveId(conv.id)}
                className={`w-full text-left px-4 py-3.5 transition hover:bg-slate-50 ${
                  activeChat.id === conv.id ? 'bg-support-light/70 border-l-4 border-support' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink truncate">{conv.customerName}</p>
                  <span className="text-[10px] text-ink-muted shrink-0">{conv.time}</span>
                </div>
                <p className="text-xs text-ink-secondary truncate mt-1">{conv.lastMessage}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] font-medium text-ink-muted">{conv.orderId}</span>
                  <StatusBadge status={conv.status} />
                </div>
              </button>
            ))}
          </div>

          {/* Chat Thread */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="px-5 py-3.5 border-b border-borderline flex items-center justify-between bg-white">
              <div>
                <p className="text-sm font-bold text-ink">{activeChat.customerName}</p>
                <p className="text-xs text-ink-secondary">Linked Order: {activeChat.orderId}</p>
              </div>
              <StatusBadge status={activeChat.status} />
            </div>

            <div className="flex-1 p-5 space-y-3 overflow-y-auto bg-slate-50/50 max-h-[380px]">
              {activeChat.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'agent' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-xs shadow-sm ${
                      m.sender === 'agent'
                        ? 'bg-support text-white rounded-br-sm'
                        : 'bg-white border border-borderline text-ink rounded-bl-sm'
                    }`}
                  >
                    <p className="leading-relaxed">{m.text}</p>
                    <div
                      className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                        m.sender === 'agent' ? 'text-emerald-100' : 'text-ink-muted'
                      }`}
                    >
                      <span>{m.time}</span>
                      {m.sender === 'agent' && <CheckCheck className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="p-3.5 border-t border-borderline bg-white flex gap-2"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Reply to ${activeChat.customerName}...`}
                className="flex-1 rounded-xl border border-borderline px-4 py-2.5 text-sm focus:border-support focus:outline-none focus:ring-2 focus:ring-support/15"
              />
              <Button type="submit" variant="support" icon={Send}>
                Send
              </Button>
            </form>
          </div>

          {/* Customer Information Panel */}
          <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-borderline p-5 bg-white space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-borderline">
              <div className="w-11 h-11 rounded-full bg-support-light text-support flex items-center justify-center font-bold">
                {activeChat.customerName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink truncate">{activeChat.customerName}</p>
                <p className="text-xs text-ink-secondary">Verified Customer</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2 text-ink-secondary">
                <Phone className="w-4 h-4 text-support" />
                <span className="text-ink font-medium">{activeChat.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-ink-secondary">
                <Mail className="w-4 h-4 text-support" />
                <span className="text-ink font-medium truncate">{activeChat.email}</span>
              </div>
              <div className="flex items-center gap-2 text-ink-secondary">
                <ShoppingBag className="w-4 h-4 text-support" />
                <span className="text-ink font-medium">Order {activeChat.orderId}</span>
              </div>
              <div className="flex items-center gap-2 text-ink-secondary">
                <User className="w-4 h-4 text-support" />
                <span className="text-ink font-medium">Channel: Live Chat</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'email' && (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-ink-secondary border-b border-borderline">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Recipient</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {emailLogs.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-xs">{e.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{e.customerName}</p>
                      <p className="text-xs text-ink-secondary">{e.email}</p>
                    </td>
                    <td className="px-4 py-3 text-ink text-xs">{e.subject}</td>
                    <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{e.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'call' && (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-ink-secondary border-b border-borderline">
                <tr>
                  <th className="px-4 py-3">Call ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Agent</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Outcome</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {callLogs.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-xs">{c.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{c.customerName}</p>
                      <p className="text-xs text-ink-secondary">{c.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{c.agent}</td>
                    <td className="px-4 py-3 font-mono text-xs">{c.duration}</td>
                    <td className="px-4 py-3 text-xs text-support-dark font-medium">{c.outcome}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{c.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
