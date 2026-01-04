export function getPhoneNumber({
  dialingPrefix,
  phone,
  defaultValue = "--",
}: {
  dialingPrefix?: string;
  phone?: string;
  defaultValue?: string | undefined;
}): string | undefined {
  if (!dialingPrefix || !phone) {
    return defaultValue;
  }
  return `${dialingPrefix} ${phone}`;
}
