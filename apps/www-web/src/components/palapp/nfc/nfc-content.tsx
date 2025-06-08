import Image from "next/image";
import AudioPlayer from "src/components/audio-player/audio-player";
import MediaDisplay from "src/components/media-display/media-display";
import { type MediaAssets } from "src/features/pal";

interface NFCContentProps {
  character?: MediaAssets;
  signature?: MediaAssets;
  audioUrl?: string;
  lang: string;
}
export default function NFCContent({
  character,
  signature,
  audioUrl,
  lang,
}: NFCContentProps) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center">
      {character ? (
        <div className="relative h-[160px] w-[220px]">
          <MediaDisplay assets={character} />
        </div>
      ) : null}
      <div className="relative mb-[5.58%] mt-[2.8%] h-[60px] w-[260px]">
        {lang === "zh" ? (
          <Image fill src="/assets/nfc/coco-mate-zh.svg" alt="art-font" />
        ) : (
          <Image fill src="/assets/nfc/coco-mate-zh.svg" alt="art-font" />
        )}
      </div>
      {signature ? (
        <div className="flex w-full flex-col items-center justify-center space-y-[1.86%] pb-[7.44%] pt-[3.72%]">
          <span className="font-poppins text-[clamp(14.88px,4.65vw,20px)] font-medium leading-[120%]">
            {lang === "zh" ? "嗨，我是" : "HELLO, I AM"}
          </span>
          <div className="relative h-[70px] w-[190px]">
            <MediaDisplay assets={signature} />
          </div>
        </div>
      ) : null}
      {audioUrl ? <AudioPlayer audioUrl={audioUrl} /> : null}
    </div>
  );
}
