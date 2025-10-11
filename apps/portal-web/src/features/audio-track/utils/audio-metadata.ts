import { parseBuffer } from "music-metadata";

export interface ParsedAudioMetadata {
  title?: string;
  artist?: string;
  albumName?: string;
  genre?: string;
  durationMillisec?: number;
  coverUrl?: string;
  lyrics?: string;
  publishTime?: string;
}

export async function parseAudioFile(file: File): Promise<ParsedAudioMetadata> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const metadata = await parseBuffer(new Uint8Array(arrayBuffer));
    // 获取作者信息
    let artist = metadata.common.artist;
    // 如果 artist 是数组，取第一个元素
    if (Array.isArray(artist)) {
      artist = artist[0];
    }
    if (!artist) {
      artist = metadata.common.artists?.[0] || metadata.common.albumartist;
    }
    artist = artist ? String(artist) : artist;
    // 直接从 ID3 标签的 USLT 字段获取歌词
    let lyrics: string | undefined;
    if (metadata.native) {
      const id3v23 = metadata.native["ID3v2.3"];
      const id3v24 = metadata.native["ID3v2.4"];
      if (id3v23 || id3v24) {
        const nativeTags = id3v24 || id3v23;
        // 查找 USLT标签
        const lyricsTag = nativeTags.find(
          (tag: unknown) => (tag as { id: string }).id === "USLT",
        );
        if (lyricsTag && (lyricsTag as { value: unknown }).value) {
          const lyricsValue = (lyricsTag as { value: unknown }).value;
          // 处理不同类型的歌词值
          if (typeof lyricsValue === "string") {
            lyrics = lyricsValue;
          } else if (typeof lyricsValue === "object" && lyricsValue !== null) {
            // 如果是对象，尝试获取 text 属性或直接序列化
            if ("text" in lyricsValue) {
              lyrics = String((lyricsValue as { text: unknown }).text);
            } else if ("lyrics" in lyricsValue) {
              lyrics = String((lyricsValue as { lyrics: unknown }).lyrics);
            } else {
              try {
                lyrics = JSON.stringify(lyricsValue);
              } catch {
                lyrics = String(lyricsValue);
              }
            }
          } else {
            lyrics = String(lyricsValue);
          }
        }
      }
    }

    return {
      title: metadata.common.title,
      artist: artist,
      albumName: metadata.common.album,
      genre: metadata.common.genre?.[0],
      durationMillisec: metadata.format.duration
        ? Math.round(metadata.format.duration * 1000)
        : undefined,
      coverUrl: metadata.common.picture?.[0]
        ? `data:${metadata.common.picture[0].format};base64,${Buffer.from(
            metadata.common.picture[0].data,
          ).toString("base64")}`
        : undefined,
      lyrics: lyrics,
      publishTime: metadata.common.year
        ? metadata.common.year.toString()
        : undefined,
    };
  } catch (error) {
    return {};
  }
}
