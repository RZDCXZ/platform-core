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
    <div className="relative mt-4 flex h-full flex-col items-center justify-center text-black">
      {character ? (
        <div className="relative h-[160px] w-[220px]">
          <MediaDisplay assets={character} />
        </div>
      ) : null}
      <div className="mb-[42px] mt-[25px] flex w-full items-center justify-center px-[11.6%]">
        <div className="relative aspect-[4.34] w-[330px]">
          <Image fill src="/assets/nfc/nfc-border.svg" alt="border" />
          <div className="absolute bottom-[5px] right-[5px] z-10 aspect-square w-[24.1%]">
            <Image fill src="/assets/nfc/nfc-bow.svg" alt="bow" />
          </div>
          <div className="absolute bottom-[16%] left-[4.8%] aspect-[4.83] w-[70%] text-[clamp(12.65px,3.9vw,17px)] leading-[141%]">
            {lang === "zh" ? (
              <div className="flex h-full w-full flex-col items-center justify-center">
                <div className="flex w-full items-center justify-center">
                  <span className="whitespace-nowrap">搭配</span>
                  <div className="relative mx-1 -mt-[2px] aspect-[5.88] w-[40%]">
                    <Image
                      fill
                      src="/assets/nfc/nfc-coco-mate.svg"
                      alt="art-font"
                    />
                  </div>
                  <span className="whitespace-nowrap">AI 互动玩具</span>
                </div>
                <span className="whitespace-nowrap">快乐互动随时开启</span>
              </div>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center">
                <div className="flex w-full items-center justify-center">
                  <span className="whitespace-nowrap">Pair with</span>
                  <div className="relative mx-1 -mt-[2px] aspect-[5.88] w-[40%]">
                    <Image
                      fill
                      src="/assets/nfc/nfc-coco-mate.svg"
                      alt="art-font"
                    />
                  </div>
                </div>
                <span className="whitespace-nowrap">
                  fun interactions anytime
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      {signature ? (
        <div className="flex w-full flex-col items-center justify-center space-y-[1.86%]">
          <span className="font-poppins text-[clamp(14.88px,4.65vw,20px)] font-medium leading-[120%]">
            {lang === "zh" ? "嗨，我是" : "HELLO, I AM"}
          </span>
          <div className="relative h-[70px] w-[190px]">
            <MediaDisplay assets={signature} />
          </div>
        </div>
      ) : null}
      {audioUrl ? (
        <AudioPlayer className="mb-14 mt-4" audioUrl={audioUrl} />
      ) : null}
    </div>
  );
}
