export default function BookGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="surface-card p-5 flex flex-col gap-3">
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-2 w-full mt-2" />
          <div className="skeleton h-8 w-full mt-3" />
        </div>
      ))}
    </div>
  );
}
