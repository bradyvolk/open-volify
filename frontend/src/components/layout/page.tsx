import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageProps {
  narrow?: boolean;
  children: ReactNode;
}

export function Page({ narrow, children }: PageProps) {
  return (
    <div className="flex-1 bg-muted/10">
      <div className={cn("container mx-auto px-4 sm:px-6 lg:px-8 py-8", narrow && "max-w-2xl")}>
        {children}
      </div>
    </div>
  );
}

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex justify-between items-center gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground mt-2">{description}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
