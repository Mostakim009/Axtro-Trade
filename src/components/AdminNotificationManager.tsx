import { useEffect, useState, useCallback } from 'react';
import {
  Bell,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Send,
  RefreshCw,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert' | string;
  is_active: boolean;
  created_at: string;
}

interface DraftNotification {
  tempId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  is_active: boolean;
}

const createEmptyDraft = (): DraftNotification => ({
  tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  title: '',
  message: '',
  type: 'info',
  is_active: true,
});

export default function AdminNotificationManager() {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // লিস্ট হাইড/শো করার স্টেট (ডিফল্ট খোলা থাকবে, চাপ দিলে হাইড হবে)
  const [listOpen, setListOpen] = useState(true);

  // একসাথে একাধিক নোটিফিকেশন যোগ করার ড্রাফট লিস্ট
  const [drafts, setDrafts] = useState<DraftNotification[]>([createEmptyDraft()]);

  // এডিট করার স্টেট
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    title: string;
    message: string;
    type: string;
    is_active: boolean;
  }>({
    title: '',
    message: '',
    type: 'info',
    is_active: true,
  });

  // বাল্ক ডিলিটের জন্য সিলেক্ট করা IDs
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const showNotice = (kind: 'ok' | 'err', text: string) => {
    setFeedback({ kind, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, message, type, is_active, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      showNotice('err', `লোড করতে সমস্যা হয়েছে: ${error.message}`);
    } else {
      setNotifications(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNotifications();

    const channel = supabase
      .channel('admin-notifications-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        () => {
          fetchNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchNotifications]);

  // নতুন ড্রাফট রো যোগ করা বা সরানো
  const addDraftRow = () => {
    setDrafts((prev) => [...prev, createEmptyDraft()]);
  };

  const removeDraftRow = (tempId: string) => {
    setDrafts((prev) =>
      prev.length === 1 ? [createEmptyDraft()] : prev.filter((d) => d.tempId !== tempId)
    );
  };

  const updateDraftField = <K extends keyof DraftNotification>(
    tempId: string,
    field: K,
    value: DraftNotification[K]
  ) => {
    setDrafts((prev) =>
      prev.map((d) => (d.tempId === tempId ? { ...d, [field]: value } : d))
    );
  };

  // একসাথে সব ভ্যালিড ড্রাফট ইনসার্ট করা
  const handleCreateMultiple = async (e: React.FormEvent) => {
    e.preventDefault();

    const validRows = drafts
      .map((d) => ({
        title: d.title.trim(),
        message: d.message.trim(),
        type: d.type,
        is_active: d.is_active,
      }))
      .filter((row) => row.title.length > 0 && row.message.length > 0);

    if (validRows.length === 0) {
      showNotice('err', 'অন্তত একটা নোটিফিকেশনের Title এবং Message লিখুন।');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('notifications').insert(validRows);
    setSubmitting(false);

    if (error) {
      showNotice('err', `সেভ করা যায়নি: ${error.message}`);
      return;
    }

    setDrafts([createEmptyDraft()]);
    showNotice('ok', `${validRows.length}টি নোটিফিকেশন সফলভাবে যোগ করা হয়েছে।`);
    fetchNotifications();
  };

  // এডিট শুরু করা ও সেভ করা
  const startEditing = (item: AdminNotification) => {
    setEditingId(item.id);
    setEditForm({
      title: item.title,
      message: item.message,
      type: item.type || 'info',
      is_active: item.is_active,
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const handleUpdateNotification = async (id: string) => {
    if (!editForm.title.trim() || !editForm.message.trim()) {
      showNotice('err', 'Title এবং Message খালি রাখা যাবে না।');
      return;
    }

    const { error } = await supabase
      .from('notifications')
      .update({
        title: editForm.title.trim(),
        message: editForm.message.trim(),
        type: editForm.type,
        is_active: editForm.is_active,
      })
      .eq('id', id);

    if (error) {
      showNotice('err', `আপডেট হয়নি: ${error.message}`);
      return;
    }

    setEditingId(null);
    showNotice('ok', 'নোটিফিকেশন আপডেট হয়েছে।');
    fetchNotifications();
  };

  // Active / Inactive টগল
  const handleToggleActive = async (item: AdminNotification) => {
    const nextState = !item.is_active;
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, is_active: nextState } : n))
    );

    const { error } = await supabase
      .from('notifications')
      .update({ is_active: nextState })
      .eq('id', item.id);

    if (error) {
      showNotice('err', `স্ট্যাটাস বদলানো যায়নি: ${error.message}`);
      fetchNotifications();
    } else {
      showNotice(
        'ok',
        nextState ? 'নোটিফিকেশন Active করা হয়েছে।' : 'নোটিফিকেশন Inactive করা হয়েছে।'
      );
    }
  };

  // সিঙ্গেল ডিলিট
  const handleDeleteSingle = async (id: string) => {
    const { error } = await supabase.from('notifications').delete().eq('id', id);

    if (error) {
      showNotice('err', `ডিলিট করা যায়নি: ${error.message}`);
      return;
    }

    setSelectedIds((prev) => {
      const copy = new Set(prev);
      copy.delete(id);
      return copy;
    });
    showNotice('ok', 'নোটিফিকেশন ডিলিট হয়েছে।');
    fetchNotifications();
  };

  // সিলেক্ট ও বাল্ক ডিলিট
  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  };

  const toggleSelectAll = () => {
    if (notifications.length > 0 && selectedIds.size === notifications.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(notifications.map((n) => n.id)));
    }
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    const { error } = await supabase.from('notifications').delete().in('id', ids);

    if (error) {
      showNotice('err', `সিলেক্টেডগুলো ডিলিট করা যায়নি: ${error.message}`);
      return;
    }

    setSelectedIds(new Set());
    showNotice('ok', `${ids.length}টি নোটিফিকেশন ডিলিট করা হয়েছে।`);
    fetchNotifications();
  };

  return (
    <div className="space-y-6">
      {/* হেডার ও ফিডব্যাক */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <Bell className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Notification Manager</h2>
            <p className="text-xs text-slate-400">
              একসাথে একাধিক নোটিফিকেশন যোগ করুন, ভুল হলে এডিট করুন বা যেকোনোটা ডিলিট করুন
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchNotifications}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-slate-300 hover:text-white border border-slate-800 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {feedback && (
        <div
          className={`px-4 py-2.5 rounded-xl text-xs font-medium border ${
            feedback.kind === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* একসাথে একাধিক নোটিফিকেশন যুক্ত করার ফর্ম */}
      <form
        onSubmit={handleCreateMultiple}
        className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-white">
            নতুন নোটিফিকেশন যোগ করুন ({drafts.length}টি রো)
          </span>
          <button
            type="button"
            onClick={addDraftRow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Another
          </button>
        </div>

        <div className="space-y-3">
          {drafts.map((draft, index) => (
            <div
              key={draft.tempId}
              className="rounded-xl bg-slate-950/80 border border-slate-800/90 p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400">
                  #{index + 1} Notification
                </span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.is_active}
                      onChange={(e) => updateDraftField(draft.tempId, 'is_active', e.target.checked)}
                      className="rounded accent-emerald-400"
                    />
                    Active
                  </label>
                  <button
                    type="button"
                    onClick={() => removeDraftRow(draft.tempId)}
                    title="Remove row"
                    className="text-slate-500 hover:text-red-400 transition p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Title (যেমন: VIP Cashback Update)"
                  value={draft.title}
                  onChange={(e) => updateDraftField(draft.tempId, 'title', e.target.value)}
                  className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <select
                  value={draft.type}
                  onChange={(e) =>
                    updateDraftField(
                      draft.tempId,
                      'type',
                      e.target.value as DraftNotification['type']
                    )
                  }
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="alert">Alert</option>
                </select>
              </div>

              <textarea
                rows={2}
                placeholder="নোটিফিকেশনের বিস্তারিত মেসেজ লিখুন..."
                value={draft.message}
                onChange={(e) => updateDraftField(draft.tempId, 'message', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-bold text-xs hover:opacity-95 disabled:opacity-50 transition"
          >
            <Send className="w-3.5 h-3.5" />
            {submitting
              ? 'Publishing...'
              : drafts.length > 1
              ? `Publish All (${drafts.length})`
              : 'Publish Notification'}
          </button>
        </div>
      </form>

      {/* বিদ্যমান নোটিফিকেশন লিস্ট (চাপ দিলে হাইড/শো হবে) */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setListOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 text-left text-xs sm:text-sm font-semibold text-white hover:text-emerald-300 transition"
          >
            <span>Saved Notifications ({notifications.length})</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800/90 text-slate-300 border border-slate-700/80">
              {listOpen ? (
                <>
                  Hide <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Show <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </span>
          </button>

          {listOpen && selectedIds.size > 0 && (
            <button
              type="button"
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/15 text-red-300 hover:bg-red-500/25 border border-red-500/30 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Selected ({selectedIds.size})
            </button>
          )}
        </div>

        {listOpen && (
          <>
            {notifications.length > 0 && (
              <div className="flex items-center justify-between pt-1 border-t border-slate-800/70">
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
                >
                  {notifications.length > 0 && selectedIds.size === notifications.length ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-500" />
                  )}
                  Select All
                </button>
              </div>
            )}

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-400">লোড হচ্ছে...</div>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                কোনো নোটিফিকেশন পাওয়া যায়নি।
              </div>
            ) : (
              <div className="space-y-2.5">
                {notifications.map((item) => {
                  const isEditing = editingId === item.id;
                  const isChecked = selectedIds.has(item.id);

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-3.5 transition ${
                        isChecked
                          ? 'bg-slate-950 border-emerald-500/40'
                          : 'bg-slate-950/70 border-slate-800/80'
                      }`}
                    >
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              type="text"
                              value={editForm.title}
                              onChange={(e) =>
                                setEditForm((prev) => ({ ...prev, title: e.target.value }))
                              }
                              className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
                            />
                            <select
                              value={editForm.type}
                              onChange={(e) =>
                                setEditForm((prev) => ({ ...prev, type: e.target.value }))
                              }
                              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                            >
                              <option value="info">Info</option>
                              <option value="success">Success</option>
                              <option value="warning">Warning</option>
                              <option value="alert">Alert</option>
                            </select>
                          </div>

                          <textarea
                            rows={2}
                            value={editForm.message}
                            onChange={(e) =>
                              setEditForm((prev) => ({ ...prev, message: e.target.value }))
                            }
                            className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
                          />

                          <div className="flex items-center justify-between">
                            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editForm.is_active}
                                onChange={(e) =>
                                  setEditForm((prev) => ({ ...prev, is_active: e.target.checked }))
                                }
                                className="rounded accent-emerald-400"
                              />
                              Active
                            </label>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleUpdateNotification(item.id)}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditing}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:text-white"
                              >
                                <X className="w-3.5 h-3.5" />
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => toggleSelectOne(item.id)}
                              className="mt-0.5 text-slate-400 hover:text-emerald-400 shrink-0"
                            >
                              {isChecked ? (
                                <CheckSquare className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>

                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                                  {item.title}
                                </h3>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 uppercase">
                                  {item.type || 'info'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleToggleActive(item)}
                                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border transition ${
                                    item.is_active
                                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                      : 'bg-slate-800 text-slate-400 border-slate-700'
                                  }`}
                                >
                                  {item.is_active ? 'Active' : 'Inactive'}
                                </button>
                              </div>

                              <p className="text-xs text-slate-300 break-words">{item.message}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditing(item)}
                              title="Edit"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800/80 transition"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSingle(item.id)}
                              title="Delete"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800/80 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}