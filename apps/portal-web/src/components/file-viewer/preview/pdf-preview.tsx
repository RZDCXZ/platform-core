"use client";

import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import React, { useEffect, useState, useRef, useCallback } from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import { BasePreviewProps, PreviewState } from "@/components/file-viewer/types/preview";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { BasePreviewContainer } from "./base-preview-container";

// 设置 PDF.js worker
if (typeof window !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;
}

/**
 * PDF 预览组件属性
 */
export interface PDFPreviewProps extends BasePreviewProps {
  /** 是否显示工具栏 */
  showToolbar?: boolean;
}

/**
 * PDF 预览组件
 *
 * 使用 PDF.js 渲染 PDF 文件，支持缩放和翻页
 * 使用统一的状态管理和错误处理
 */
export const PDFPreview: React.FC<PDFPreviewProps> = ({
  src,
  name,
  className,
  type = "application/pdf",
  background = "muted",
  showToolbar = true
}) => {
  const { state, setSuccess, setError } = usePreviewState(
    PreviewState.LOADING
  );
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
      setError("PDF URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, setError]);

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
          setSuccess();
        }
      } catch (error) {
        console.error("Error loading PDF:", error);
        if (isMounted) {
          setError("PDF文档加载失败");
        }
      }
    };

    loadPDF();

    // 清理函数
    return () => {
      isMounted = false;
      setPdfDoc(prevDoc => {
        if (prevDoc) {
          prevDoc.destroy();
        }
        return null;
      });
    };
  }, [pdfUrl, setSuccess, setError]);

  // 渲染当前页面
  const renderPage = useCallback(async (pageNumber: number) => {
    if (!pdfDoc || !canvasRef.current || renderingRef.current) return;

    try {
      renderingRef.current = true;
      setIsRendering(true);

      const page = await pdfDoc.getPage(pageNumber);
      const canvas = canvasRef.current;

      // 确保 canvas 存在且已挂载到 DOM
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

      // 设置 canvas 尺寸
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
    }
  }, [pdfDoc, zoom]);

  // 当页面或缩放改变时重新渲染
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current || renderingRef.current) return;

    // 清除之前的定时器
    if (renderTimerRef.current) {
      clearTimeout(renderTimerRef.current);
    }

    // 设置新的防抖渲染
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

  // 缩放控制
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

  // 翻页控制
  const handlePreviousPage = useCallback(() => {
    if (renderingRef.current || currentPage <= 1) return;
    setCurrentPage(prev => prev - 1);
  }, [currentPage]);

  const handleNextPage = useCallback(() => {
    if (renderingRef.current || currentPage >= totalPages) return;
    setCurrentPage(prev => prev + 1);
  }, [currentPage, totalPages]);

  return (
    <BasePreviewContainer
      state={state}
      className={className}
      type={type}
      name={name}
      background={background}
      loadingText="加载PDF文档中..."
      errorText="PDF文档加载失败"
    >
      <div className={cn("w-full max-h-[80vh] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden")}>
        {/* 工具栏 */}
        {showToolbar && (
          <div className="flex items-center justify-between p-3 border-b bg-white dark:bg-gray-800 shadow-sm border-gray-200 dark:border-gray-700">
            {/* 文件名 */}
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

            {/* 控制按钮 */}
            <div className="flex items-center gap-2">
              {/* 缩放控制 */}
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleZoomOut}
                  disabled={zoom <= 0.5}
                >
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <span className="text-xs min-w-[3rem] text-center text-gray-700 dark:text-gray-200">
                  {Math.round(zoom * 100)}%
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleZoomIn}
                  disabled={zoom >= 3.0}
                >
                  <ZoomIn className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleResetZoom}
                  className="text-xs"
                >
                  重置
                </Button>
              </div>

              {/* 翻页控制 */}
              {totalPages > 1 && (
                <div className="flex items-center gap-1 ml-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handlePreviousPage}
                    disabled={currentPage <= 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-xs min-w-[3rem] text-center text-gray-700 dark:text-gray-200">
                    {currentPage}/{totalPages}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleNextPage}
                    disabled={currentPage >= totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PDF 内容区域 */}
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
    </BasePreviewContainer>
  );
};
