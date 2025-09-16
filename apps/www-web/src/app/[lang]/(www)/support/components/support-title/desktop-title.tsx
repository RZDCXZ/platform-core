"use client";

import { LANGUAGES, useLang } from "src/lib/i18n";

interface ComponentProps {
  dict: any;
}

export function SupportTitleWithDesktop({ dict }: ComponentProps) {
  const lang = useLang();
  return (
    <div className="flex w-full flex-col items-center justify-start overflow-hidden bg-white">
      <div className="h-[60px]" />
      <div className="screenLargeDesktop:bg-repeat-x screenLargeDesktop:bg-contain animate__animated animate__fadeInUp flex h-[9.5em] max-h-[280px] w-full items-center justify-center bg-[url('/assets/support-bg.svg')] bg-cover bg-center bg-no-repeat">
        <div
          className={`animate__animated animate__fadeInUp font-bold leading-[1.8em] text-black ${lang === LANGUAGES.EN ? "text-[2.5em]" : "text-[2em]"}`}
          style={{ animationDelay: "500ms" }}
        >
          {dict["Support Title"]}
        </div>
      </div>
    </div>
  );
}
