"use client";

import { useEffect } from "react";

interface ComponentProps {
  dict: any;
  appAndroidUrl: string;
  appIosUrl: string;
}

export default function Tips({
  dict,
  appAndroidUrl,
  appIosUrl,
}: ComponentProps) {
  useEffect(() => {
    const isAndroid = /android/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if ((isIOS && appIosUrl) || (isAndroid && appAndroidUrl)) {
      const cancelButtons = Array.from(
        document.getElementsByClassName("cancelDownload"),
      );
      const timeoutId = setTimeout(() => {
        // eslint-disable-next-line no-alert, @typescript-eslint/no-unsafe-argument  -- 使用 window.confirm 弹出确认对话框，提示用户是否下载应用
        if (window.confirm(dict.autoDownloadTips)) {
          if (isIOS && appIosUrl) {
            location.href = appIosUrl;
          }
          if (isAndroid && appAndroidUrl) {
            location.href = appAndroidUrl;
          }
        }
      }, 3000);
      cancelButtons.forEach((cancelButton) => {
        cancelButton.addEventListener("click", () => {
          clearTimeout(timeoutId);
        });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
  }, []);
  return null;
}
