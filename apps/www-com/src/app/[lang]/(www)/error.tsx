"use client";

// Error components must be Client Components
import { useEffect } from "react";

export default function Error({
  error,
  resetErrorBoundary,
}: {
  error: any;
  resetErrorBoundary: any;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    // console.error(error);
  }, [error]);

  return (
    <div>
      <h2>Something went wrong!</h2>
      <button
        onClick={
          // Attempt to recover by trying to re-render the segment
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call -- 历史遗留问题
          () => resetErrorBoundary()
        }
      >
        Try again
      </button>
    </div>
  );
}
