"use client";
import Image from "next/image";
import AudioPlayer from "src/components/audio-player/audio-player";
import MediaDisplay from "src/components/media-display/media-display";
import { type MediaAssets } from "src/features/pal";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface NFCContentProps {
  character?: MediaAssets;
  signature?: MediaAssets;
  audioUrl?: string;
}

export default function NFCContent({
  character,
  signature,
  audioUrl,
}: NFCContentProps) {
  const lang = useLang();
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex flex-col items-center justify-center p-6 pb-8 [@media(min-aspect-ratio:430/816)]:p-0">
        {character ? (
          <div className="h-64 w-64 relative">
            <MediaDisplay assets={character} className="h-full w-full" />
          </div>
        ) : null}
        <div className="relative h-20 w-80">
          <Image
            fill
            src="/assets/nfc/nfc-border.svg"
            alt="border"
            className="z-0 h-full w-full"
          />
          <div className="absolute bottom-2 right-1 z-10 h-20 w-20">
            <Image src="/assets/nfc/nfc-bow.png" alt="bow" fill />
          </div>
          <div className="w-56 absolute left-4 top-4 z-20 flex h-12 text-center text-base font-normal text-black">
            <p className="absolute left-0 right-0 top-0 flex h-6 flex-row items-center justify-center gap-1 text-center leading-6">
              {lang === LANGUAGES.ZH ? "搭配" : "Pair with"}
              <Image
                src="/assets/nfc/nfc-coco-mate.svg"
                alt="CocoMate"
                width={100}
                height={16}
                className="h-4 w-auto"
              />
              {lang === LANGUAGES.ZH ? "AI 互动玩具" : ""}
            </p>
            <p className="absolute bottom-0 left-0 right-0 flex h-6 flex-row items-center justify-center text-center leading-6">
              {lang === LANGUAGES.ZH
                ? "快乐互动随时开启"
                : "Fun interactions anytime"}
            </p>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-2 px-6 pb-8 pt-4 [@media(min-aspect-ratio:430/816)]:gap-0">
        {signature ? (
          <>
            <p className="text-center text-xl font-medium leading-6 text-black">
              {lang === LANGUAGES.ZH ? "你好呀，我是" : "HELLO, I AM"}
            </p>
            <div className="w-64 relative h-20">
              <MediaDisplay assets={signature} className="h-full w-full" />
            </div>
          </>
        ) : null}
        {audioUrl ? (
          <AudioPlayer
            audioUrl={audioUrl}
            autoPlay
            className="-my-4 cursor-pointer"
          />
        ) : null}
      </div>
    </div>
  );
}
