'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

interface Props {
  placeholder: string;
  onAdd: (value: string) => Promise<void>;
  secondPlaceholder?: string;
}

export default function AddItemForm({ placeholder, onAdd, secondPlaceholder }: Props) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [second, setSecond] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    setLoading(true);
    await onAdd(secondPlaceholder ? `${value}||${second}` : value);
    setValue('');
    setSecond('');
    setOpen(false);
    setLoading(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-2.5 px-5 py-4 rounded-2xl border border-dashed border-[#d0d0cc] text-[#9a9a96] text-base hover:bg-white hover:border-[#b0b0aa] transition-all"
      >
        <Plus size={18} />
        Add custom
      </button>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#e8e8e6] shadow-sm p-4 space-y-3">
      <input
        autoFocus
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl border border-[#e8e8e6] bg-[#fafaf9] text-base text-[#2e2e2e] placeholder-[#b0b0aa] focus:border-[#94a3b8] focus:bg-white outline-none transition-all"
      />
      {secondPlaceholder && (
        <input
          value={second}
          onChange={e => setSecond(e.target.value)}
          placeholder={secondPlaceholder}
          className="w-full px-4 py-3 rounded-xl border border-[#e8e8e6] bg-[#fafaf9] text-base text-[#2e2e2e] placeholder-[#b0b0aa] focus:border-[#94a3b8] focus:bg-white outline-none transition-all"
        />
      )}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={handleSubmit as any}
          disabled={loading}
          className="flex-1 py-3 rounded-xl bg-[#3b82f6] text-white text-base font-medium disabled:opacity-50 hover:bg-[#2563eb] transition-colors"
        >
          {loading ? 'Adding…' : 'Add'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex-1 py-3 rounded-xl bg-[#f5f4f2] text-[#6b6b6b] text-base border border-[#e8e8e6] hover:bg-[#efefed] transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
