import { useCallback, useRef, useState } from "react";

export enum BatchExecutorStatus {
  IDLE = "IDLE",
  RUNNING = "RUNNING",
  CANCELLED = "CANCELLED",
  COMPLETED = "COMPLETED",
}

export type BatchExecutorItem<T, R> = {
  item: T;
  result?: R;
  error?: unknown;
};

export type BatchExecutorOptions<T, R> = {
  items: T[];
  execute: (item: T, index: number) => Promise<R>;
  concurrency?: number;
  onProgress?: (done: number, total: number) => void;
};

export type BatchExecutorReturn<T, R> = {
  start: () => void;
  cancel: () => void;
  reset: () => void;
  results: BatchExecutorItem<T, R>[];
  status: BatchExecutorStatus;
  progress: number;
  completed: number;
  total: number;
};

export function useBatchExecutor<T, R>(
  options: BatchExecutorOptions<T, R>,
): BatchExecutorReturn<T, R> {
  const { items, execute, concurrency = 5, onProgress } = options;
  const [results, setResults] = useState<BatchExecutorItem<T, R>[]>([]);
  const [status, setStatus] = useState<BatchExecutorStatus>(
    BatchExecutorStatus.IDLE,
  );
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [total, setTotal] = useState(0);

  const cancelRef = useRef(false);

  const reset = useCallback(() => {
    cancelRef.current = false;
    setStatus(BatchExecutorStatus.IDLE);
    setProgress(0);
    setCompleted(0);
    setTotal(0);
    setResults([]);
  }, []);

  const cancel = useCallback(() => {
    cancelRef.current = true;
    setStatus(BatchExecutorStatus.CANCELLED);
  }, []);

  const start = useCallback(() => {
    if (status === BatchExecutorStatus.RUNNING) return;

    setStatus(BatchExecutorStatus.RUNNING);
    setProgress(0);
    setCompleted(0);
    setResults([]);
    cancelRef.current = false;

    const total = items.length;
    setTotal(total);
    const results: BatchExecutorItem<T, R>[] = [];
    let inFlight = 0;
    let currentIndex = 0;
    let completed = 0;

    return new Promise<void>((resolve) => {
      const runNext = () => {
        if (cancelRef.current || currentIndex >= total) {
          if (completed >= total || cancelRef.current) {
            setStatus(
              cancelRef.current
                ? BatchExecutorStatus.CANCELLED
                : BatchExecutorStatus.COMPLETED,
            );
            setResults([...results]);
            resolve();
          }
          return;
        }

        const index = currentIndex++;
        inFlight++;

        execute(items[index], index)
          .then((res) => {
            results.push({ item: items[index], result: res });
          })
          .catch((err) => {
            results.push({ item: items[index], error: err });
          })
          .finally(() => {
            inFlight--;
            completed++;
            const currentProgress = completed / total;
            setProgress(currentProgress);
            setCompleted(completed);
            setResults([...results]);
            onProgress?.(completed, total);

            if (completed >= total) {
              setStatus(
                cancelRef.current
                  ? BatchExecutorStatus.CANCELLED
                  : BatchExecutorStatus.COMPLETED,
              );
              resolve();
            } else if (!cancelRef.current) {
              runNext();
            }
          });

        if (
          inFlight < concurrency &&
          currentIndex < total &&
          !cancelRef.current
        ) {
          runNext();
        }
      };

      // Start initial batch
      for (
        let i = 0;
        i < Math.min(concurrency, total) && !cancelRef.current;
        i++
      ) {
        runNext();
      }

      // Handle empty items case
      if (total === 0) {
        setStatus(BatchExecutorStatus.COMPLETED);
        resolve();
      }
    });
  }, [items, execute, concurrency, onProgress, status]);

  return { start, cancel, reset, results, status, progress, completed, total };
}
