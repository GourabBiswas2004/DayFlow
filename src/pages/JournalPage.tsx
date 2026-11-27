import React, { useMemo, useState } from 'react';
import { BookOpen, Smile, Meh, Frown, Sparkles, Zap, Trash2, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JournalEntry, MoodType } from '../types';
import { formatDisplayDate, getTodayISO } from '../utils/dateUtils';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const MOODS: { id: MoodType; label: string; icon: typeof Smile; color: string }[] = [
  { id: 'great', label: 'Great', icon: Sparkles, color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10' },
  { id: 'good', label: 'Good', icon: Smile, color: 'text-sky-400 border-sky-500/40 bg-sky-500/10' },
  { id: 'neutral', label: 'Neutral', icon: Meh, color: 'text-[#D1D5DB] border-[#3B3F4B] bg-[#292C34]/40' },
  { id: 'low', label: 'Low', icon: Frown, color: 'text-amber-400 border-amber-500/40 bg-amber-500/10' },
  { id: 'stressed', label: 'Stressed', icon: Zap, color: 'text-rose-400 border-rose-500/40 bg-rose-500/10' },
];

export function JournalPage() {
  const { journalEntries, saveJournalEntry, deleteJournalEntry } = useApp();
  const todayISO = getTodayISO();

  const [selectedDate, setSelectedDate] = useState(todayISO);
  const existingForDate = useMemo(
    () => journalEntries.find((e) => e.date === selectedDate),
    [journalEntries, selectedDate]
  );

  const [mood, setMood] = useState<MoodType>(existingForDate?.mood ?? 'good');
  const [reflection, setReflection] = useState(existingForDate?.reflection ?? '');
  const [gratitude, setGratitude] = useState(existingForDate?.gratitude ?? '');
  const [notes, setNotes] = useState(existingForDate?.notes ?? '');
  const [entryToDelete, setEntryToDelete] = useState<JournalEntry | null>(null);

  const loadEntry = (dateISO: string) => {
    setSelectedDate(dateISO);
    const found = journalEntries.find((e) => e.date === dateISO);
    setMood(found?.mood ?? 'good');
    setReflection(found?.reflection ?? '');
    setGratitude(found?.gratitude ?? '');
    setNotes(found?.notes ?? '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflection.trim() && !notes.trim() && !gratitude.trim()) return;
    await saveJournalEntry(
      {
        date: selectedDate,
        mood,
        reflection: reflection.trim(),
        gratitude: gratitude.trim() || undefined,
        notes: notes.trim() || undefined,
      },
      existingForDate?.id
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Daily Journal</h1>
          <p className="text-sm text-[#9CA3AF] mt-0.5">
            Private, 100% local reflections, mood tracking, and daily notes
          </p>
        </div>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => {
            if (e.target.value) loadEntry(e.target.value);
          }}
          className="px-3.5 py-2 rounded-xl bg-[#191B21] border border-[#292C34] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editor */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-[#191B21] border border-[#292C34] rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div>
            <p className="text-xs font-medium text-[var(--accent)] uppercase tracking-wider">
              {formatDisplayDate(selectedDate)}
            </p>
            <h2 className="text-base font-semibold text-white mt-0.5">
              How are you feeling today?
            </h2>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {MOODS.map((m) => {
              const Icon = m.icon;
              const active = mood === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border text-xs font-medium transition-all ${
                    active
                      ? m.color
                      : 'bg-[#101114] border-[#292C34] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Daily Reflection
            </label>
            <textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              rows={3}
              placeholder="What went well today? What did you learn?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Gratitude (Optional)
            </label>
            <input
              type="text"
              value={gratitude}
              onChange={(e) => setGratitude(e.target.value)}
              placeholder="One thing you're grateful for today..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Freeform Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Ideas, thoughts, or brain dump..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101114] border border-[#292C34] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[var(--accent)] resize-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{existingForDate ? 'Update Entry' : 'Save Entry'}</span>
          </button>
        </form>

        {/* Past Entries */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">Recent Entries</h2>
          {journalEntries.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Your journal is empty"
              description="Capture your thoughts and mood locally. Only stored on your device."
            />
          ) : (
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {journalEntries.map((entry) => {
                const moodMeta = MOODS.find((m) => m.id === entry.mood) ?? MOODS[1];
                const MoodIcon = moodMeta.icon;
                return (
                  <div
                    key={entry.id}
                    className={`p-4 rounded-2xl border transition-colors cursor-pointer ${
                      entry.date === selectedDate
                        ? 'bg-[#191B21] border-[var(--accent)]/60'
                        : 'bg-[#191B21] border-[#292C34] hover:border-[#3A3F4B]'
                    }`}
                    onClick={() => loadEntry(entry.date)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`p-1.5 rounded-lg border ${moodMeta.color}`}>
                          <MoodIcon className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-semibold text-white">
                          {entry.date}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEntryToDelete(entry);
                        }}
                        className="p-1 text-[#6B7280] hover:text-rose-400"
                        aria-label="Delete journal entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {entry.reflection && (
                      <p className="text-xs text-[#D1D5DB] mt-2 line-clamp-2">
                        {entry.reflection}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(entryToDelete)}
        onClose={() => setEntryToDelete(null)}
        onConfirm={() => {
          if (entryToDelete) deleteJournalEntry(entryToDelete.id);
        }}
        title="Delete Journal Entry"
        description={`Delete your journal entry for ${entryToDelete?.date}?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
