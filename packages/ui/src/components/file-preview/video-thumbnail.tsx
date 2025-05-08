import { VideoIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { Skeleton } from "../skeleton";
import { extractVideoThumbnail } from "./helpers";

import type { ReactElement } from "react";

export function VideoThumbnail({
  file,
}: {
  file: string | Blob;
}): ReactElement {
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
      } catch (error) {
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
    return <Skeleton className="ui-size-full" />;
  }

  if (hasError || !thumbnailUrl) {
    return <VideoIcon className="ui-size-full bg-gray-300" />;
  }

  return (
    <img
      alt="video-thumbnail"
      className="ui-size-full ui-object-cover"
      src={thumbnailUrl}
    />
  );
}
