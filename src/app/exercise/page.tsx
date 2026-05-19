import { getExercises, logExercise } from '@/lib/actions';
import QuickCard from '@/components/QuickCard';
import AddItemForm from '@/components/AddItemForm';

export const dynamic = 'force-dynamic';

export default async function ExercisePage() {
  const exercises = await getExercises();

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-[#9a9a96] uppercase tracking-wide mb-1">Today</p>
        <h1 className="text-3xl font-bold text-[#1e1e1e] leading-tight">Activity</h1>
        <p className="text-sm text-[#9a9a96] mt-1">Tap to log movement or rest</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#e8e8e6] shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-[#f0efed]">
          <span className="text-xs font-semibold text-[#b0b0aa] uppercase tracking-widest">Activities</span>
        </div>
        <div className="p-3 space-y-2">
          {(exercises as any[]).map(ex => (
            <QuickCard
              key={ex.id}
              label={ex.name}
              onTap={async () => {
                'use server';
                await logExercise(ex.id);
              }}
            />
          ))}
        </div>
        <div className="px-3 pb-3">
          <AddItemForm
            placeholder="Activity name (e.g. Gentle yoga)"
            onAdd={async (val: string) => {
              'use server';
              await logExercise(null, val);
            }}
          />
        </div>
      </div>
    </div>
  );
}
