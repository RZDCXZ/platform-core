import { type MetadataResponse } from "@/types/upload";

export const getUploadMetadata = async (url: string) => {
  const res = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    return;
  }
  const json = (await res.json()) as MetadataResponse;
  return json;
};
