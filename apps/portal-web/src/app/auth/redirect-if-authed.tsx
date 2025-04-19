"use client";

import type { ReactNode } from "react";
import { Suspense, useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { useAuthContext } from "@/contexts/auth";
import { routes } from "@/lib/routes";

function RedirectIfAuthed({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuthContext();

  const searchParams = useSearchParams();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check authentication once when component mounts
    if (isLoggedIn()) {
      router.replace(searchParams.get("redirectTo") ?? routes.home.index.path);
    } else {
      setIsLoading(false);
    }
  }, [isLoggedIn, router, searchParams]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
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
  return (
    <Suspense>
      <RedirectIfAuthed>{children}</RedirectIfAuthed>
    </Suspense>
  );
}
