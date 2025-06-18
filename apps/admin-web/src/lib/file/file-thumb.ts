import AudioIcon from 'src/assets/audio-icon.svg';
import FileIcon from 'src/assets/file-icon.svg';
import FilePdfIcon from 'src/assets/file-pdf.svg';
import FileZipIcon from 'src/assets/file-zip.svg';
import VideoIcon from 'src/assets/video.svg';

// 文件类型映射表
const fileTypeMap: Record<string, string> = {
  // 音频文件
  mp3: 'audio/mp3',
  wav: 'audio/wav',
  m4a: 'audio/m4a',
  ogg: 'audio/ogg',

  // 图片文件
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',

  // 视频文件
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  avi: 'video/avi',
  webm: 'video/webm',
  wmv: 'video/x-ms-wmv',

  // 文档文件
  doc: 'application/msword',
  docx: 'application/msword',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.ms-excel',
  pdf: 'application/pdf',

  // 压缩文件
  zip: 'application/zip',
  rar: 'application/x-rar-compressed',

  // riv 文件
  riv: 'application/rive', // 假设 riv 文件的 MIME 类型为 application/octet-stream
};

// 文件类型对应的缩略图映射表
const fileThumbMap: Record<string, string> = {
  'audio/': AudioIcon,
  'image/': '', // 图片直接使用文件 URL
  'video/': VideoIcon,
  'application/pdf': FilePdfIcon,
  'application/zip': FileZipIcon,
  'application/x-rar-compressed': FileZipIcon,
};

// 根据文件扩展名解析 MIME 类型
export const parseFileTypeFromUrl = (url: string): string => {
  const extension = url?.split('.').pop()?.toLowerCase();
  return fileTypeMap[extension || ''] || 'application/octet-stream';
};

// 获取文件类型（优先通过 type 判断，其次通过 url 后缀判断）
export const getFileType = ({
  file,
}: {
  file: {
    url: string;
    type?: string; // type 可选，可能为空
  };
}): string => {
  if (file.type) {
    if (file.type.startsWith('audio/')) return 'audio';
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.endsWith('rive')) return 'rive';
  }

  // 如果 type 不存在或无法识别，通过 url 后缀判断
  const mimeType = parseFileTypeFromUrl(file.url);
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType === 'application/rive') return 'rive';
  if (mimeType === 'application/pdf') return 'document';
  if (mimeType === 'application/zip' || mimeType === 'application/x-rar-compressed') return 'archive';

  return 'unknown';
};

// 获取文件的缩略图 URL
export const getFileThumbUrl = (file: { url?: string; type?: string }): string => {
  const mimeType = file.type || parseFileTypeFromUrl(file.url);

  // 如果是图片类型，直接返回文件 URL
  if (mimeType.startsWith('image/')) {
    return file.url;
  }

  // 从缩略图映射表中获取对应的图标
  for (const [key, icon] of Object.entries(fileThumbMap)) {
    if (mimeType.startsWith(key)) {
      return icon || file.url; // 如果是图片类型，返回文件 URL
    }
  }

  // 默认返回通用文件图标
  return FileIcon;
};
