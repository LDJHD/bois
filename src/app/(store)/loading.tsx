export default function StoreLoading() {
  return (
    <div className="container-page py-10">
      <div className="h-4 w-44 animate-pulse rounded-full bg-cream" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded-lg bg-cream" />
          <div className="h-4 w-full animate-pulse rounded-full bg-cream/80" />
          <div className="h-4 w-5/6 animate-pulse rounded-full bg-cream/80" />
          <div className="h-64 animate-pulse rounded-2xl border border-sand bg-white" />
        </div>
        <div className="h-80 animate-pulse rounded-2xl border border-sand bg-white" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-2xl border border-sand bg-white" />
        ))}
      </div>
    </div>
  );
}
