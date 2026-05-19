'use client';

import { useState } from 'react';
import ScaleInput from '@/components/ScaleInput';
import { logSymptoms } from '@/lib/actions';

export default function SymptomsPage() {
  const [energy, setEnergy] = useState(3);
  const [weakness, setWeakness] = useState(3);
  const [vision, setVision] = useState(3);
  const [breathing, setBreathing] = useState(3);
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    setLoading(true);
    await logSymptoms({ energy, weakness, vision, breathing, notes });
    setSaved(true);
    setLoading(false);
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <div className="w-16 h-16 rounded-full bg-[#f0faf4] border border-[#b7e4c7] flex items-center justify-center text-2xl">
          ✓
        </div>
        <div>
          <h2 className="text-xl font-semibold text-[#2e2e2e]">Symptoms logged</h2>
          <p className="text-sm text-[#9a9a96] mt-1">Your entry has been saved for today.</p>
        </div>
        <button
          onClick={() => setSaved(false)}
          className="text-[#3b82f6] text-sm mt-2 hover:underline"
        >
          Log again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-[#9a9a96] uppercase tracking-wide mb-1">Today</p>
        <h1 className="text-3xl font-bold text-[#1e1e1e] leading-tight">How are you feeling?</h1>
        <p className="text-sm text-[#9a9a96] mt-1">Rate each symptom: 1 = none, 5 = severe</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#e8e8e6] shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-[#f0efed]">
          <span className="text-xs font-semibold text-[#b0b0aa] uppercase tracking-widest">Symptom Check-in</span>
        </div>
        <div className="p-5 space-y-6">
          <ScaleInput label="Energy level" value={energy} onChange={setEnergy} />
          <ScaleInput label="Muscle weakness" value={weakness} onChange={setWeakness} />
          <ScaleInput label="Vision issues" value={vision} onChange={setVision} />
          <ScaleInput label="Breathing difficulty" value={breathing} onChange={setBreathing} />

          <div>
            <label className="block text-base font-medium text-[#2e2e2e] mb-2">Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any notes about how you feel today…"
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-[#e8e8e6] bg-[#fafaf9] text-base text-[#2e2e2e] placeholder-[#b0b0aa] focus:border-[#94a3b8] focus:bg-white outline-none resize-none transition-all"
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full py-4 rounded-2xl bg-[#3b82f6] text-white text-lg font-semibold shadow-sm disabled:opacity-50 hover:bg-[#2563eb] transition-colors"
      >
        {loading ? 'Saving…' : 'Save Check-in'}
      </button>
    </div>
  );
}
