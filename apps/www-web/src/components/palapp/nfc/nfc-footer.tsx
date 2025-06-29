import Link from "next/link";

interface NFCFooterProps {
  lang: string;
  buyLink?: string;
}

export default function NFCFooter({ lang, buyLink }: NFCFooterProps) {
  return (
    <div className="mt-[-60px] flex h-[190px] flex-none flex-col items-center justify-center px-6 pb-10 pt-6">
      <Link
        href={buyLink ?? ""}
        className="z-10 flex h-16 w-full max-w-[1280px] cursor-pointer items-center justify-center rounded-full bg-[#50B9FA] text-[clamp(15px,4.7vw,20px)] font-medium text-white shadow-[0_-10px_20px_5px_rgba(255,255,255,1)] hover:!text-white"
        style={{
          WebkitTextFillColor: "white",
          color: "white !important",
          WebkitTapHighlightColor: "transparent",
          textDecoration: "none",
        }}
      >
        {lang === "zh" ? "Hai！一起玩耍吧！" : "Hai! Let's play Together!"}
      </Link>
      <div className="mt-5 text-center text-[11px] font-normal text-[#969598]">
        Copyright © HAIVIVI All Rights Reserved.
      </div>
    </div>
  );
}
