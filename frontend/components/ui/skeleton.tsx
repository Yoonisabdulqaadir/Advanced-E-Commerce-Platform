import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-shimmer rounded-xl bg-[linear-gradient(90deg,rgba(148,163,184,0.1)_25%,rgba(148,163,184,0.2)_37%,rgba(148,163,184,0.1)_63%)] bg-[length:400px_100%]",
        className
      )}
      {...props}
    />
  );
}
