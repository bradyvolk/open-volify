import { cn } from "@/lib/utils";

interface ErrorAlertProps {
  error: Error | null | undefined;
  className?: string;
}

export function ErrorAlert({ error, className }: ErrorAlertProps) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className={cn("p-4 rounded-md bg-destructive/10 text-destructive text-sm", className)}
    >
      {error.message}
    </div>
  );
}
