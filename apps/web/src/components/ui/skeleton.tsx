import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-slate-100", className)}
      {...props}
    />
  );
}

function PropertyCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-between">
      <div className="relative aspect-[16/10] w-full bg-slate-100 animate-pulse" />
      <div className="p-4 sm:p-5 space-y-3">
        <div className="flex justify-between items-center">
          <div className="h-3 w-28 bg-slate-100 rounded-md animate-pulse" />
          <div className="h-3 w-12 bg-slate-100 rounded-md animate-pulse" />
        </div>
        <div className="h-5 w-44 bg-slate-100 rounded-md animate-pulse" />
        <div className="flex gap-2">
          <div className="h-4 w-16 bg-slate-100 rounded-md animate-pulse" />
          <div className="h-4 w-16 bg-slate-100 rounded-md animate-pulse" />
          <div className="h-4 w-12 bg-slate-100 rounded-md animate-pulse" />
        </div>
      </div>
      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
        <div className="h-6 w-24 bg-slate-100 rounded-md animate-pulse" />
        <div className="h-7 w-20 bg-slate-100 rounded-lg animate-pulse" />
      </div>
    </div>
  );
}

export { Skeleton, PropertyCardSkeleton };
