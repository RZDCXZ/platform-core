import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 音频裁剪
 * @param url 原始音频 URL
 * @param startTime 开始时间（秒）
 * @param endTime 结束时间（秒）
 * @returns Promise<string> 裁剪后音频的 Blob URL
 */
export async function cropAudio(
  url: string,
  startTime: number,
  endTime: number,
): Promise<string> {
  // 创建 AudioContext
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 兼容性处理
  const audioContext = new (window.AudioContext ||
    // @ts-expect-error - webkit兼容性
    window.webkitAudioContext)();

  try {
    // 加载音频
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    // 裁剪音频
    const duration = endTime - startTime;
    const clipLength = Math.floor(audioBuffer.sampleRate * duration);
    const clipBuffer = audioContext.createBuffer(
      audioBuffer.numberOfChannels,
      clipLength,
      audioBuffer.sampleRate,
    );

    for (let i = 0; i < audioBuffer.numberOfChannels; i++) {
      const channelData = audioBuffer.getChannelData(i);
      const clipChannelData = clipBuffer.getChannelData(i);
      const startOffset = Math.floor(audioBuffer.sampleRate * startTime);

      for (let j = 0; j < clipLength; j++) {
        const sourceIndex = startOffset + j;
        clipChannelData[j] =
          sourceIndex < channelData.length ? channelData[sourceIndex] : 0;
      }
    }

    // 转换为 WAV Blob URL
    const length = clipBuffer.length;
    const channels = clipBuffer.numberOfChannels;
    const sampleRate = clipBuffer.sampleRate;
    const buffer = new ArrayBuffer(44 + length * channels * 2);
    const view = new DataView(buffer);

    // WAV 文件头
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(0, "RIFF");
    view.setUint32(4, 36 + length * channels * 2, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * channels * 2, true);
    view.setUint16(32, channels * 2, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, length * channels * 2, true);

    // 写入音频数据
    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let channel = 0; channel < channels; channel++) {
        const sample = Math.max(
          -1,
          Math.min(1, clipBuffer.getChannelData(channel)[i]),
        );
        view.setInt16(
          offset,
          sample < 0 ? sample * 0x8000 : sample * 0x7fff,
          true,
        );
        offset += 2;
      }
    }

    return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
  } finally {
    await audioContext.close();
  }
}
