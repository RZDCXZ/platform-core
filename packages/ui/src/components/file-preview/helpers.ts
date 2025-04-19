import { FileTypes } from "./types";

// 获取文件的缩略图 URL
export const getThumbnailUrl = (file: string | Blob): string => {
  if (file instanceof Blob) {
    return URL.createObjectURL(file); // 如果是 Blob 对象，生成一个临时 URL
  } else if (typeof file === "string") {
    return file; // 如果是字符串，直接返回作为 URL
  }
  return ""; // 默认返回空字符串
};

// 根据文件获取文件类型
export const getFileTypeFromFile = (file: string | Blob): FileTypes => {
  if (file instanceof Blob) {
    const mimeType = file.type.split("/")[0];
    if (mimeType === "image") {
      return FileTypes.IMAGE;
    } else if (mimeType === "video") {
      return FileTypes.VIDEO;
    } else if (file.type === "application/pdf") {
      return FileTypes.PDF;
    } else if (file.type.startsWith("audio/")) {
      return FileTypes.AUDIO;
    } else if (
      file.type === "application/octet-stream" &&
      (file as File).name &&
      (file as File).name.endsWith(".riv")
    ) {
      return FileTypes.RIVE;
    }
    return FileTypes.OTHER;
  } else if (typeof file === "string") {
    // 根据文件扩展名推断文件类型
    const isImage = /\.(?:jpg|jpeg|png|gif|bmp|svg|tiff)$/i.test(file);
    const isVideo = /\.(?:mp4|avi|mov|wmv)$/i.test(file);
    const isPdf = /\.pdf$/i.test(file);
    const isAudio = /\.(?:mp3|wav|ogg|flac)$/i.test(file);
    const isRive = /\.riv$/i.test(file);

    if (isImage) return FileTypes.IMAGE;
    if (isVideo) return FileTypes.VIDEO;
    if (isPdf) return FileTypes.PDF;
    if (isAudio) return FileTypes.AUDIO;
    if (isRive) return FileTypes.RIVE;
    return FileTypes.OTHER;
  }
  return FileTypes.OTHER;
};

// 获取文件的 MIME 类型
export const getMimeType = (file: string | Blob): string => {
  if (file instanceof Blob) {
    return file.type || getDefaultMimeType(file);
  }

  if (file.endsWith(".mp4")) return "video/mp4";
  if (file.endsWith(".webm")) return "video/webm";
  if (file.endsWith(".mov")) return "video/quicktime";
  if (file.endsWith(".avi")) return "video/x-msvideo";
  if (file.endsWith(".mp3")) return "audio/mp3";
  if (file.endsWith(".wav")) return "audio/wav";
  if (file.endsWith(".ogg")) return "audio/ogg";
  if (file.endsWith(".flac")) return "audio/flac";

  return getDefaultMimeType(file);
};

// 获取默认的 MIME 类型
const getDefaultMimeType = (file: string | Blob): string => {
  const fileType = getFileTypeFromFile(file);
  return fileType === FileTypes.VIDEO ? "video/mp4" : "audio/mp3";
};

// 视频缩略图提取函数
export const extractVideoThumbnail = (
  videoFile: string | Blob,
): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = "anonymous";

      // 创建视频URL
      const videoUrl =
        typeof videoFile === "string"
          ? videoFile
          : URL.createObjectURL(videoFile);

      video.src = videoUrl;

      // 监听加载事件
      video.onloadeddata = () => {
        // 设置时间到略微超过开始位置以避免黑屏
        video.currentTime = 0.3;
      };

      // 当视频定位到指定时间点后触发
      video.onseeked = () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }

        try {
          // 绘制视频帧到canvas
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          // 转换为图片URL
          const thumbnailUrl = canvas.toDataURL("image/jpeg");
          resolve(thumbnailUrl);
        } catch (e) {
          // 如果仍然失败，返回一个错误
          reject(new Error("Failed to generate thumbnail"));
        }

        // 如果是Blob，释放URL
        if (typeof videoFile !== "string") {
          URL.revokeObjectURL(videoUrl);
        }
      };

      // 处理错误
      video.onerror = () => {
        if (typeof videoFile !== "string") {
          URL.revokeObjectURL(videoUrl);
        }
        reject(new Error("Failed to load video"));
      };
    } catch (error) {
      reject(new Error("Failed to load video"));
    }
  });
};
