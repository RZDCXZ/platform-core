"use client";

import { t } from "@lingui/core/macro";
import { useEffect } from "react";

interface ComponentProps {
  appAndroidUrl: string;
  appIosUrl: string;
}

export default function Tips({ appAndroidUrl, appIosUrl }: ComponentProps) {
  useEffect(() => {
    const isAndroid = /android/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if ((isIOS && appIosUrl) || (isAndroid && appAndroidUrl)) {
      const cancelButtons = Array.from(
        document.getElementsByClassName("cancelDownload"),
      );
      const timeoutId = setTimeout(() => {
        if (window.confirm(t`autoDownloadTips`)) {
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
