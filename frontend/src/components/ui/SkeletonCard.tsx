export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-soft border border-sand-200 animate-pulse">
      <div className="h-52 bg-sand-200" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-sand-200 rounded w-3/4" />
        <div className="h-3 bg-sand-200 rounded w-1/2" />
        <div className="flex justify-between pt-2">
          <div className="h-5 bg-sand-200 rounded w-1/3" />
          <div className="h-8 bg-sand-200 rounded-lg w-24" />
        </div>
      </div>
    </div>
  );
}
