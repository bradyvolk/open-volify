import { useState } from "react";
import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface ErrorAlertProps {
  error: Error | null | undefined;
  /** Applied inside the collapsing region, so spacing collapses along with the alert. */
  className?: string;
}

/**
 * Destructive alert that expands into view when `error` is set and collapses when it clears.
 * It stays mounted so both transitions animate, and keeps showing the last error's message
 * while collapsing.
 */
export function ErrorAlert({ error, className }: ErrorAlertProps) {
  const [lastError, setLastError] = useState(error);
  if (error && error !== lastError) setLastError(error);

  const isOpen = !!error;
  const shownError = error ?? lastError;

  return (
    <div
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <div className={className}>
          {shownError && (
            <Alert variant="destructive">
              <CircleAlertIcon />
              <AlertDescription>{shownError.message}</AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}
