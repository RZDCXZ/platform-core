import { LANGUAGES, useLang } from "src/lib/i18n";

interface ComponentProps {
  className?: string;
  iconSize?: number;
}

export function WatchVideo({ className, iconSize }: ComponentProps) {
  const lang = useLang();
  const clsN = `bg-black rounded-full flex items-center justify-center hover:text-[#2cade4] group ${className}`;
  return (
    <div className={clsN}>
      {lang === LANGUAGES.ZH ? "观看视频" : "Watch video"}
      <svg
        className="ml-[8px] stroke-white group-hover:stroke-[#2cade4]"
        fill="none"
        height={iconSize ?? 40}
        viewBox="0 0 24 24"
        width={iconSize ?? 40}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M1.5 12C1.5 17.799 6.20101 22.5 12 22.5C17.799 22.5 22.5 17.799 22.5 12C22.5 6.20101 17.799 1.5 12 1.5C6.20101 1.5 1.5 6.20101 1.5 12Z"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.16667"
        />
        <path
          d="M9.66667 15.5V8.5L15.5 12L9.66667 15.5Z"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.16667"
        />
      </svg>
    </div>
  );
}
