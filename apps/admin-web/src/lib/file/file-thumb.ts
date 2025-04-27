import AudioIcon from 'src/assets/audio-icon.svg';
import FileIcon from 'src/assets/file-icon.svg';
import FilePdfIcon from 'src/assets/file-pdf.svg';
import FileZipIcon from 'src/assets/file-zip.svg';
import VideoIcon from 'src/assets/video.svg';

export const parseFileTypeFromUrl = (url: string) => {
  const extension = url?.split('.').pop()?.toLowerCase();
  switch (extension) {
    // 音频文件
    case 'mp3':
      return 'audio/mp3';
    case 'wav':
      return 'audio/wav';
    case 'm4a':
      return 'audio/m4a';
    case 'ogg':
      return 'audio/ogg';

    // 图片文件
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'gif':
      return 'image/gif';
    case 'webp':
      return 'image/webp';

    // 视频文件
    case 'mp4':
      return 'video/mp4';
    case 'mov':
      return 'video/quicktime';
    case 'avi':
      return 'video/avi';
    case 'webm':
      return 'video/webm';
    case 'wmv':
      return 'video/x-ms-wmv';

    // 文档文件
    case 'doc':
    case 'docx':
      return 'application/msword';
    case 'xls':
    case 'xlsx':
      return 'application/vnd.ms-excel';
    case 'pdf':
      return 'application/pdf';

    // 压缩文件
    case 'zip':
      return 'application/zip';
    case 'rar':
      return 'application/x-rar-compressed';

    default:
      return 'application/octet-stream';
  }
};
export const getFileThumbUrl = (file) => {
  const fileType = file.type || parseFileTypeFromUrl(file.url);
  if (
    fileType.startsWith('image/') ||
    fileType.includes('png') ||
    fileType.includes('jpg') ||
    fileType.includes('jpeg')
  ) {
    return file.url || file.thumbUrl;
  }
  if (fileType.startsWith('audio/')) {
    return AudioIcon;
  }
  if (fileType === 'application/pdf') {
    return FilePdfIcon;
  }
  if (fileType.startsWith('video/')) {
    return VideoIcon;
  }
  if (fileType.includes('zip') || fileType.includes('rar')) {
    return FileZipIcon;
  }
  return FileIcon;
};
