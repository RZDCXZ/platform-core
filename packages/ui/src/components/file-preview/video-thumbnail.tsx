import type { ReactElement} from "react";
import { useEffect, useState } from "react";

import { VideoIcon } from "lucide-react";

import { Skeleton } from "../skeleton";

import { extractVideoThumbnail } from "./helpers";

export function VideoThumbnail({ file }: { file: string | Blob }): ReactElement {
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
      return <Skeleton className="ui-w-full ui-h-full" />;
    }
    
    if (hasError || !thumbnailUrl) {
      return <VideoIcon className="ui-w-full ui-h-full bg-gray-300" />;
    }
    
    return (
      <img 
        alt="video-thumbnail" 
        className="ui-w-full ui-h-full ui-object-contain" 
        src={thumbnailUrl} 
      />
    );
  }