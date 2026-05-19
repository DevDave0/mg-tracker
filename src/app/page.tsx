import { getMedications, getTodayLogs, logMedication, addMedication } from '@/lib/actions';
import QuickCard from '@/components/QuickCard';
import AddItemForm from '@/components/AddItemForm';
import { format } from 'date-fns';

export const dynamic = 'force-dynamic';

export default async function MedsPage() {
  const [meds, todayLogs] = await Promise.all([getMedications(), getTodayLogs()]);
  const takenIds = new Set(todayLogs.medLogs.map(l => l.medication_id));
  const takenCount = takenIds.size;
  const totalCount = (meds as any[]).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <p className="text-sm font-medium text-[#9a9a96] uppercase tracking-wide mb-1">
          {format(new Date(), 'EEEE, MMMM d')}
        </p>
        <h1 className="text-3xl font-bold text-[#1e1e1e] leading-tight">Medications</h1>
        <p className="text-sm text-[#9a9a96] mt-1">
          {takenCount} of {totalCount} taken today
        </p>
      </div>

      {/* Card section */}
      <div className="bg-white rounded-2xl border border-[#e8e8e6] shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-[#f0efed]">
          <span className="text-xs font-semibold text-[#b0b0aa] uppercase tracking-widest">Daily Medications</span>
        </div>
        <div className="p-3 space-y-2">
          {(meds as any[]).map(med => (
            <QuickCard
              key={med.id}
              label={med.name}
              sublabel={med.dosage ?? undefined}
              done={takenIds.has(med.id)}
              onTap={async () => {
                'use server';
                await logMedication(med.id);
              }}
            />
          ))}
        </div>
        <div className="px-3 pb-3">
          <AddItemForm
            placeholder="Medication name"
            secondPlaceholder="Dosage (e.g. 60mg)"
            onAdd={async (val: string) => {
              'use server';
              const [name, dosage] = val.split('||');
              await addMedication(name, dosage);
            }}
          />
        </div>
      </div>
    </div>
  );
}
