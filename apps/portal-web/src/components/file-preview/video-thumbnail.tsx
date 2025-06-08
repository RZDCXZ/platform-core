import { VideoIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { extractVideoThumbnail } from "./helpers";

export function VideoThumbnail({ file }: { file: string | Blob }) {
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const getThumbnail = async () => {
      try {
        const url = await extractVideoThumbnail(file);
        if (isMounted) {
          setThumbnailUrl(url);
          setIsLoading(false);
        }
      } catch {
        if (isMounted) {
          setHasError(true);
          setIsLoading(false);
        }
      }
    };

    void getThumbnail();

    return () => {
      isMounted = false;
    };
  }, [file]);

  if (isLoading) {
    return <Skeleton className="size-full" />;
  }

  if (hasError || !thumbnailUrl) {
    return <VideoIcon className="size-full bg-gray-300" />;
  }

  return (
    <Image
      alt="video-thumbnail"
      className="size-full object-cover"
      fill
      objectFit="cover"
      src={thumbnailUrl}
    />
  );
}
