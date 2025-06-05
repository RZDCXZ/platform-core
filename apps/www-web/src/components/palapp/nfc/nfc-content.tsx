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
    <div className="flex w-full grow items-center justify-center">
      <div className="flex h-full min-h-[450px] w-full min-w-[320px] max-w-[430px] flex-col items-center justify-center">
        {character ? (
          <div className="aspect-square w-[60.47%] p-[7.7%]">
            <div className="relative h-full w-full">
              <MediaDisplay assets={character} />
            </div>
          </div>
        ) : null}

        <div className="mb-[5.58%] mt-[2.8%] w-full px-[11.6%]">
          <div className="relative aspect-[4.34] w-full">
            <Image fill src="/assets/nfc-border.svg" alt="border" />
            <div className="absolute bottom-[5px] right-[5px] z-10 aspect-square w-[24.1%]">
              <Image fill src="/assets/nfc-bow.svg" alt="bow" />
            </div>
            <div className="absolute bottom-[16%] left-[4.8%] aspect-[4.83] w-[70%] text-[clamp(12.65px,3.9vw,17px)] leading-[141%]">
              {lang === "zh" ? (
                <div className="flex h-full w-full flex-col items-center justify-center">
                  <div className="flex w-full items-center justify-center">
                    <span>搭配</span>
                    <div className="relative mx-1 -mt-[2px] aspect-[5.88] w-[40%]">
                      <Image
                        fill
                        src="/assets/nfc-coco-mate.svg"
                        alt="art-font"
                      />
                    </div>
                    <span>AI 互动玩具</span>
                  </div>
                  <span>快乐互动随时开启</span>
                </div>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center">
                  <div className="flex w-full items-center justify-center">
                    <span>Pair with</span>
                    <div className="relative mx-1 -mt-[2px] aspect-[5.88] w-[40%]">
                      <Image
                        fill
                        src="/assets/nfc-coco-mate.svg"
                        alt="art-font"
                      />
                    </div>
                  </div>
                  <span>fun interactions anytime</span>
                </div>
              )}
            </div>
          </div>
        </div>
        {audioUrl || signature ? (
          <div className="flex w-full flex-col items-center justify-center space-y-[1.86%] pb-[7.44%] pt-[3.72%]">
            {signature ? (
              <>
                <span className="font-poppins text-[clamp(14.88px,4.65vw,20px)] font-medium leading-[120%]">
                  {lang === "zh" ? "嗨，我是" : "HELLO, I AM"}
                </span>
                <div className="relative aspect-[3.25] w-[60.5%]">
                  <Image
                    fill
                    src={signature.image?.url ?? ""}
                    alt="signature"
                    objectFit="cover"
                  />
                </div>
              </>
            ) : null}
            {audioUrl ? (
              <div className="relative aspect-square">
                <AudioPlayer audioUrl={audioUrl} />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
