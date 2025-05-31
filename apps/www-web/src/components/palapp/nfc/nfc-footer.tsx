import Link from "next/link";

interface NFCFooterProps {
  lang: string;
  buyLink?: string;
}

export default function NFCFooter({ lang, buyLink }: NFCFooterProps) {
  return (
    <>
      <div className="h-[clamp(125px,39vw,152px)] w-full shrink-0" />
      <div className="absolute bottom-0 left-0 z-10 flex h-[clamp(125px,39vw,152px)] w-full flex-col items-center justify-center">
        <div className="flex h-[42.1%] w-full shrink-0 flex-col items-center justify-end bg-transparent px-[5.6%]">
          <Link
            href={buyLink ?? ""}
            className="flex h-full w-full min-w-[284px] max-w-[1280px] cursor-pointer items-center justify-center rounded-full bg-[#50B9FA] text-[clamp(15px,4.7vw,20px)] font-medium text-white shadow-[0_-10px_20px_5px_rgba(255,255,255,1)]"
          >
            {lang === "zh" ? "Hai！一起玩耍吧！" : "Hai! Let's play Together!"}
          </Link>
        </div>
        <div className="flex w-full grow flex-col justify-start bg-transparent">
          <div className="flex h-[45.5%] w-full shrink-0 flex-col justify-end">
            <span className="text-center text-[clamp(8px,2.5vw,11px)] text-[#969598]">
              Copyright © HAIVIVI All Rights Reserved.
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
