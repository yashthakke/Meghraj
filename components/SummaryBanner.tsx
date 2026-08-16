interface SummaryBannerProps {
  total: number;
  finished: number;
  inProgress: number;
  completionRate: number; // 0-100, already computed by the caller via useMemo
}

export default function SummaryBanner({
  total,
  finished,
  inProgress,
  completionRate,
}: SummaryBannerProps) {
  return (
    <div className="surface-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-label">Reading completion</p>
          <p className="text-display mt-1">{completionRate}%</p>
        </div>

        <div className="flex gap-6">
          <Stat label="Total" value={total} />
          <Stat label="In progress" value={inProgress} />
          <Stat label="Finished" value={finished} />
        </div>
      </div>

      <div className="mt-4 h-2 w-full rounded-full bg-ink/8 overflow-hidden">
        <div
          className="h-full rounded-full bg-brand-600 dark:bg-brand-500 transition-all duration-500"
          style={{ width: `${completionRate}%` }}
        />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-right">
      <p className="text-subheading">{value}</p>
      <p className="text-caption">{label}</p>
    </div>
  );
}
