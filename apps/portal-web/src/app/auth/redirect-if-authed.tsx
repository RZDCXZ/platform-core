"use client";

import { useState } from "react";

import type { ReactNode } from "react";

function RedirectIfAuthed({ children }: { children: ReactNode }) {
  // const { isLoggedIn } = useAuthContext();

  // const searchParams = useSearchParams();
  // const router = useRouter();

  const [isLoading] = useState(true);

  // useEffect(() => {
  //   isLoggedIn()
  //     .then((res) => {
  //       if (res) {
  //         router.replace(
  //           searchParams.get("redirectTo") ?? routes.home.index.path,
  //         );
  //       }
  //       setIsLoading(false);
  //     })
  //     .catch(() => {
  //       setIsLoading(false);
  //     });
  // }, [isLoggedIn, router, searchParams]);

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
  return (
    // <Suspense>
    <RedirectIfAuthed>{children}</RedirectIfAuthed>
    // </Suspense>
  );
}
