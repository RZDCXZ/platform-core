/* eslint-disable @typescript-eslint/no-unsafe-member-access -- disable rule for this file*/
/* eslint-disable @typescript-eslint/no-unsafe-call -- disable rule for this file*/
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- disable rule for this file*/
import { FileTextIcon } from "lucide-react";
import Image from "next/image";
import { getDocument } from "pdfjs-dist";
import { useEffect, useState } from "react";

import "pdfjs-dist/build/pdf.worker.mjs";

export function PDFThumbnail({ src }: { src: string }) {
  const [thumbnail, setThumbnail] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    const renderThumbnail = async () => {
      try {
        setIsLoading(true);
        // Load the PDF document
        const loadingTask = getDocument(src);
        const pdf = await loadingTask.promise;

        // Get the first page
        const page = await pdf.getPage(1);
        const scale = 1.5;
        const viewport = page.getViewport({ scale });

        // Prepare canvas for rendering
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        // Render PDF page to canvas
        await page.render({
          canvasContext: context,
          viewport,
        }).promise;

        // Convert canvas to data URL
        const dataUrl = canvas.toDataURL("image/png");
        setThumbnail(dataUrl);
      } catch (err) {
        // eslint-disable-next-line no-console -- 这里是为了调试PDF缩略图
        console.log("PDF file err detected", err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    void renderThumbnail();
  }, [src]);

  if (isLoading) {
    return (
      <div className="flex size-full items-center justify-center bg-gray-200">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (error) {
    return <FileTextIcon className="size-full bg-gray-400" />;
  }

  return (
    <Image
      alt="PDF thumbnail"
      className="size-full object-cover"
      fill
      objectFit="cover"
      src={thumbnail}
    />
  );
}
