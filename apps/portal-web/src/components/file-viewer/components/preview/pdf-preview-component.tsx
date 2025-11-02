/**
 * PDF预览组件（纯渲染版本）
 * 只负责渲染PDF内容，不包含状态管理逻辑
 */

"use client";

import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import React, { useEffect, useState, useRef, useCallback } from "react";

import type { BasePreviewComponentProps } from "@/components/file-viewer/types/preview";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// 设置 PDF.js worker
if (typeof window !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;
}

/**
 * PDF预览组件属性
 */
export interface PDFPreviewComponentProps extends BasePreviewComponentProps {
  /** 是否显示工具栏 */
  showToolbar?: boolean;
}

/**
 * 纯渲染的PDF预览组件
 */
export const PDFPreviewComponent: React.FC<PDFPreviewComponentProps> = ({
  src,
  name,
  className,
  onError,
  showToolbar = true
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderingRef = useRef<boolean>(false);
  const renderTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [zoom, setZoom] = useState(1.0);
  const [isRendering, setIsRendering] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string>("");

  // 创建和管理 PDF URL
  useEffect(() => {
    let url: string;
    let shouldCleanup = false;

    try {
      if (typeof src === "string") {
        url = src;
      } else {
        url = URL.createObjectURL(src);
        shouldCleanup = true;
      }

      setPdfUrl(url);
    } catch (error) {
      onError?.("PDF URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, onError]);

  // 加载 PDF 文档
  useEffect(() => {
    if (!pdfUrl) return;

    let isMounted = true;

    const loadPDF = async () => {
      try {
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        const pdf = await loadingTask.promise;

        if (isMounted) {
          setPdfDoc(pdf);
          setTotalPages(pdf.numPages);
          setCurrentPage(1);
        }
      } catch (error) {
        console.error("Error loading PDF:", error);
        if (isMounted) {
          onError?.("PDF文档加载失败");
        }
      }
    };

    loadPDF();

    return () => {
      isMounted = false;
      setPdfDoc(prevDoc => {
        if (prevDoc) {
          prevDoc.destroy();
        }
        return null;
      });
    };
  }, [pdfUrl, onError]);

  // 渲染当前页面
  const renderPage = useCallback(async (pageNumber: number) => {
    if (!pdfDoc || !canvasRef.current || renderingRef.current) return;

    try {
      renderingRef.current = true;
      setIsRendering(true);

      const page = await pdfDoc.getPage(pageNumber);
      const canvas = canvasRef.current;

      if (!canvas || !canvas.isConnected) {
        renderingRef.current = false;
        setIsRendering(false);
        return;
      }

      const context = canvas.getContext("2d");
      if (!context) {
        console.error("Failed to get 2D context from canvas");
        renderingRef.current = false;
        setIsRendering(false);
        return;
      }

      const viewport = page.getViewport({ scale: zoom });

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };

      await page.render(renderContext).promise;
      renderingRef.current = false;
      setIsRendering(false);
    } catch (error) {
      console.error("Error rendering page:", error);
      renderingRef.current = false;
      setIsRendering(false);
      onError?.("PDF页面渲染失败");
    }
  }, [pdfDoc, zoom, onError]);

  // 当页面或缩放改变时重新渲染
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current || renderingRef.current) return;

    if (renderTimerRef.current) {
      clearTimeout(renderTimerRef.current);
    }

    renderTimerRef.current = setTimeout(() => {
      if (!renderingRef.current && pdfDoc && canvasRef.current) {
        renderPage(currentPage);
      }
    }, 150);

    return () => {
      if (renderTimerRef.current) {
        clearTimeout(renderTimerRef.current);
        renderTimerRef.current = null;
      }
    };
  }, [pdfDoc, currentPage, zoom, renderPage]);

  // 控制函数
  const handleZoomIn = useCallback(() => {
    if (renderingRef.current) return;
    setZoom(prev => Math.min(prev * 1.2, 3.0));
  }, []);

  const handleZoomOut = useCallback(() => {
    if (renderingRef.current) return;
    setZoom(prev => Math.max(prev / 1.2, 0.5));
  }, []);

  const handleResetZoom = useCallback(() => {
    if (renderingRef.current) return;
    setZoom(1.0);
  }, []);

  const handlePreviousPage = useCallback(() => {
    if (renderingRef.current || currentPage <= 1) return;
    setCurrentPage(prev => prev - 1);
  }, [currentPage]);

  const handleNextPage = useCallback(() => {
    if (renderingRef.current || currentPage >= totalPages) return;
    setCurrentPage(prev => prev + 1);
  }, [currentPage, totalPages]);

  if (!pdfDoc) {
    return null;
  }

  return (
    <div className={cn("w-full max-h-[80vh] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden", className)}>
      {showToolbar && (
        <div className="flex items-center justify-between p-3 border-b bg-white dark:bg-gray-800 shadow-sm border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            {name && (
              <div className="text-sm font-medium text-gray-700 dark:text-gray-200">{name}</div>
            )}
            {totalPages > 0 && (
              <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                {totalPages} 页
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Button size="sm" variant="outline" onClick={handleZoomOut} disabled={zoom <= 0.5}>
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="text-xs min-w-[3rem] text-center text-gray-700 dark:text-gray-200">
                {Math.round(zoom * 100)}%
              </span>
              <Button size="sm" variant="outline" onClick={handleZoomIn} disabled={zoom >= 3.0}>
                <ZoomIn className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="outline" onClick={handleResetZoom} className="text-xs">
                重置
              </Button>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1 ml-2">
                <Button size="sm" variant="outline" onClick={handlePreviousPage} disabled={currentPage <= 1}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-xs min-w-[3rem] text-center text-gray-700 dark:text-gray-200">
                  {currentPage}/{totalPages}
                </span>
                <Button size="sm" variant="outline" onClick={handleNextPage} disabled={currentPage >= totalPages}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="relative overflow-auto max-h-[65vh] flex justify-center items-start p-4 bg-gray-100 dark:bg-gray-900">
        {isRendering && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 z-10">
            <div className="text-sm text-muted-foreground">渲染中...</div>
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="max-w-full max-h-full shadow-lg bg-white border"
          style={{
            display: pdfDoc ? "block" : "none",
            imageRendering: "auto"
          }}
        />
      </div>
    </div>
  );
};
