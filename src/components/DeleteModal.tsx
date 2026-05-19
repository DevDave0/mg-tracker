'use client';

import { useState } from 'react';
import { Trash2, X, AlertTriangle } from 'lucide-react';
import { deleteData } from '@/lib/actions';
import { useRouter } from 'next/navigation';

interface Props {
  weekStart: string; // yyyy-MM-dd
  todayStr: string;  // yyyy-MM-dd
}

type Scope = 'day' | 'week' | 'all';

const OPTIONS: { scope: Scope; label: string; desc: string }[] = [
  { scope: 'day',  label: 'Delete today\'s entries', desc: 'Removes all logs from today only.' },
  { scope: 'week', label: 'Delete this week',         desc: 'Removes all logs from this week.' },
  { scope: 'all',  label: 'Delete all history',       desc: 'Permanently clears all data.' },
];

export default function DeleteModal({ weekStart, todayStr }: Props) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Scope | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function reset() {
    setOpen(false);
    setSelected(null);
    setConfirming(false);
  }

  async function handleDelete() {
    if (!selected) return;
    setLoading(true);
    const date = selected === 'day' ? todayStr : weekStart;
    await deleteData(selected, date);
    setLoading(false);
    reset();
    router.refresh();
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#e8e8e6] bg-white text-[#9a9a96] text-sm hover:border-[#fca5a5] hover:text-[#ef4444] transition-all"
      >
        <Trash2 size={15} />
        Reset
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            onClick={reset}
          />

          {/* Modal */}
          <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-xl border border-[#e8e8e6] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#f0efed]">
              <div className="flex items-center gap-2 text-[#2e2e2e]">
                <AlertTriangle size={18} className="text-[#f59e0b]" />
                <span className="font-semibold text-base">Clear Data</span>
              </div>
              <button onClick={reset} className="text-[#b0b0aa] hover:text-[#6b6b6b] transition-colors">
                <X size={20} />
              </button>
            </div>

            {!confirming ? (
              <div className="p-4 space-y-2">
                <p className="text-sm text-[#9a9a96] px-1 pb-1">Select what to remove:</p>
                {OPTIONS.map(opt => (
                  <button
                    key={opt.scope}
                    onClick={() => setSelected(opt.scope)}
                    className={`w-full text-left px-4 py-3.5 rounded-2xl border transition-all ${
                      selected === opt.scope
                        ? 'border-[#fca5a5] bg-[#fff5f5]'
                        : 'border-[#e8e8e6] bg-[#fafaf9] hover:bg-white hover:border-[#d0d0cc]'
                    }`}
                  >
                    <span className={`block text-base font-medium ${selected === opt.scope ? 'text-[#dc2626]' : 'text-[#2e2e2e]'}`}>
                      {opt.label}
                    </span>
                    <span className="block text-xs text-[#9a9a96] mt-0.5">{opt.desc}</span>
                  </button>
                ))}

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => selected && setConfirming(true)}
                    disabled={!selected}
                    className="flex-1 py-3.5 rounded-2xl bg-[#fee2e2] text-[#dc2626] text-base font-medium disabled:opacity-40 hover:bg-[#fecaca] transition-colors"
                  >
                    Continue
                  </button>
                  <button
                    onClick={reset}
                    className="flex-1 py-3.5 rounded-2xl bg-[#f5f4f2] text-[#6b6b6b] text-base border border-[#e8e8e6]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 space-y-4 text-center">
                <p className="text-base text-[#2e2e2e] font-medium leading-relaxed">
                  Are you sure you want to{' '}
                  <span className="text-[#dc2626]">
                    {OPTIONS.find(o => o.scope === selected)?.label.toLowerCase()}
                  </span>?
                </p>
                <p className="text-sm text-[#9a9a96]">This cannot be undone.</p>
                <div className="flex gap-2">
                  <button
                    onClick={handleDelete}
                    disabled={loading}
                    className="flex-1 py-3.5 rounded-2xl bg-[#dc2626] text-white text-base font-semibold disabled:opacity-50 hover:bg-[#b91c1c] transition-colors"
                  >
                    {loading ? 'Deleting…' : 'Yes, delete'}
                  </button>
                  <button
                    onClick={() => setConfirming(false)}
                    className="flex-1 py-3.5 rounded-2xl bg-[#f5f4f2] text-[#6b6b6b] text-base border border-[#e8e8e6]"
                  >
                    Go back
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
