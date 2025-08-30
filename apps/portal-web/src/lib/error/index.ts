import { FieldValues, UseFormSetError } from "react-hook-form";

export function makeErrorSequence<TFieldValues extends FieldValues>(
  setError: UseFormSetError<TFieldValues>,
) {
  return (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      setError(key, { message: value });
    });
  };
}
