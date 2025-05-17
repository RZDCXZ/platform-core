interface ComponentProps {
  lang: string;
  dict: any;
}

export function SupportTitle({ lang, dict }: ComponentProps) {
  return (
    <div className="flex w-full flex-col items-center justify-start overflow-hidden bg-white">
      <div className="h-[60px]" />
      <div className="screenLargeDesktop:bg-repeat-x screenLargeDesktop:bg-contain animate__animated animate__fadeInUp flex h-[9.5em] max-h-[280px] w-full items-center justify-center bg-[url('/assets/support-bg.svg')] bg-cover bg-center bg-no-repeat">
        <div
          className={`animate__animated animate__fadeInUp font-bold leading-[1.8em] text-black ${lang === "en" ? "text-[2.5em]" : "text-[2em]"}`}
          style={{ animationDelay: "500ms" }}
        >
          {dict["Support Title"]}
        </div>
      </div>
    </div>
  );
}

export function SupportTitleWithMobile({ dict }: ComponentProps) {
  return (
    <div className="flex w-full flex-col items-center justify-start overflow-hidden bg-white">
      <div className="h-[80px]" />
      <div className="animate__animated animate__fadeInUp flex w-full items-center justify-center">
        <div
          className="animate__animated animate__fadeInUp w-2/3 text-center text-[1.6em] font-bold leading-[1.25em] text-black"
          style={{ animationDelay: "500ms" }}
        >
          {dict["Support Title Mobile"]}
        </div>
      </div>
      <div className="h-5" />
    </div>
  );
}
