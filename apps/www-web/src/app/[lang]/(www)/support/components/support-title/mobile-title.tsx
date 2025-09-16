interface ComponentProps {
  lang: string;
  dict: any;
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
