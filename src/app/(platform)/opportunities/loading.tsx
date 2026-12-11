import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="h-[45vh] w-full animate-pulse bg-muted" />
      <div className="border-b border-border/60 bg-background/85">
        <div className="container mx-auto px-6 py-4 sm:px-8 lg:px-12">
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>
      <div className="container mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex flex-col space-y-6 py-8">
          <Skeleton className="h-10 w-64 rounded-xl" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[360px] w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
