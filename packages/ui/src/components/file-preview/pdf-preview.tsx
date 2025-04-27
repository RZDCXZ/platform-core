import type { ReactElement } from "react";
import { useEffect, useState } from "react";

import * as pdfjsLib from "pdfjs-dist";

import "pdfjs-dist/build/pdf.worker.mjs";
import Loading from "../loading/loading.tsx";

import { getThumbnailUrl } from "./helpers";

interface PDFPreviewProps {
  file: string | Blob;
}

export function PdfPreview({ file }: PDFPreviewProps): ReactElement {
  const [pages, setPages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    const renderAllPages = async () => {
      try {
        setIsLoading(true);
        const fileUrl = typeof file === "string" ? file : getThumbnailUrl(file);

        // Load the PDF document
        const loadingTask = pdfjsLib.getDocument(fileUrl);
        const pdf = await loadingTask.promise;

        const totalPages = pdf.numPages;

        // Get all page numbers
        const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

        // Get all pages in parallel
        const pdfPages = await Promise.all(
          pageNumbers.map((pageNum) => pdf.getPage(pageNum)),
        );

        // Render all pages in parallel
        const renderedPagesPromises = pdfPages.map((page) => {
          const scale = 1.5;
          const viewport = page.getViewport({ scale });

          // Prepare canvas for rendering
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");

          if (!context) return null;

          canvas.width = viewport.width;
          canvas.height = viewport.height;

          // Render PDF page to canvas
          return page
            .render({
              canvasContext: context,
              viewport,
            })
            .promise.then(() => {
              // Convert canvas to data URL
              return canvas.toDataURL("image/png");
            });
        });

        // Wait for all renders to complete and filter out nulls
        const renderedPages = (await Promise.all(renderedPagesPromises)).filter(
          (page): page is string => page !== null,
        );

        setPages(renderedPages);
      } catch (err) {
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    void renderAllPages();
  }, [file]);

  if (isLoading) {
    return (
      <div className="ui-flex ui-justify-center ui-items-center ui-w-full ui-h-full">
        <Loading size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="ui-flex ui-justify-center ui-items-center ui-w-full ui-h-full ui-bg-gray-100">
        <p className="ui-text-red-500">Failed to load PDF</p>
      </div>
    );
  }

  return (
    <div className="ui-flex ui-flex-col ui-w-full ui-h-full ui-overflow-y-auto ui-gap-4 ui-p-4">
      {pages.map((pageUrl, index) => (
        <div
          className="ui-flex ui-justify-center ui-w-full ui-bg-white ui-shadow-md"
          key={`pdf-page-${index + 1}`}
        >
          <img
            alt={`Page ${index + 1}`}
            className="ui-w-full ui-object-contain"
            src={pageUrl}
          />
        </div>
      ))}
    </div>
  );
}

export default PdfPreview;
