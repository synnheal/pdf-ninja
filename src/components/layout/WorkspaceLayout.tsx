"use client";

import { cn } from "@/lib/utils";

interface WorkspaceLayoutProps {
  sidebar?: React.ReactNode;
  preview?: React.ReactNode;
  options?: React.ReactNode;
  children?: React.ReactNode;
}

export function WorkspaceLayout({
  sidebar,
  preview,
  options,
  children,
}: WorkspaceLayoutProps) {
  if (children) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6">
        {children}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div
        className={cn(
          "grid gap-4",
          sidebar && options
            ? "lg:grid-cols-[280px_1fr_300px]"
            : sidebar
            ? "lg:grid-cols-[280px_1fr]"
            : options
            ? "lg:grid-cols-[1fr_300px]"
            : "grid-cols-1"
        )}
      >
        {sidebar && (
          <aside className="space-y-4 overflow-y-auto max-h-[calc(100vh-8rem)]">
            {sidebar}
          </aside>
        )}

        <section className="min-h-[400px] flex items-center justify-center">
          {preview}
        </section>

        {options && (
          <aside className="space-y-4 overflow-y-auto max-h-[calc(100vh-8rem)]">
            {options}
          </aside>
        )}
      </div>
    </div>
  );
}
