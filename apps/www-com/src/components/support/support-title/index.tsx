interface ComponentProps {
  lang: string;
  dict: any;
}

export function SupportTitle({ lang, dict }: ComponentProps) {
  return (
    <div className="w-full flex flex-col justify-start items-center bg-white overflow-hidden">
      <div className="h-[60px]" />
      <div className="w-full h-[9.5em] max-h-[280px] flex justify-center items-center bg-[url('/assets/support-bg.svg')] bg-no-repeat bg-center bg-cover screenLargeDesktop:bg-repeat-x screenLargeDesktop:bg-contain animate__animated animate__fadeInUp">
        <div
          className={`animate__animated animate__fadeInUp text-black font-bold leading-[1.8em] ${lang === "en" ? "text-[2.5em]" : "text-[2em]"}`}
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
    <div className="w-full flex flex-col justify-start items-center bg-white overflow-hidden">
      <div className="h-[80px]" />
      <div className="w-full flex justify-center items-center animate__animated animate__fadeInUp">
        <div
          className="animate__animated animate__fadeInUp w-2/3 text-black font-bold leading-[1.25em] text-[1.6em] text-center"
          style={{ animationDelay: "500ms" }}
        >
          {dict["Support Title Mobile"]}
        </div>
      </div>
      <div className="h-5" />
    </div>
  );
}
