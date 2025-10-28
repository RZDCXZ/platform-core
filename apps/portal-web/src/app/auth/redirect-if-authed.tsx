"use client";

import { useState } from "react";

import type { ReactNode } from "react";

function RedirectIfAuthed({ children }: { children: ReactNode }) {
  const [isLoading] = useState(true);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="border-primary size-12 animate-spin rounded-full border-4 border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}

export function RedirectIfAuthedSuspense({
  children,
}: {
  children: ReactNode;
}) {
  return (<RedirectIfAuthed>{children}</RedirectIfAuthed>);
}
