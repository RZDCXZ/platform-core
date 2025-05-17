/* eslint-disable tailwindcss/enforces-shorthand -- 历史遗留问题 */
import Link from "next/link";

interface ComponentProps {
  lang?: string;
  className?: string;
}

export function ShopNow({ lang, className }: ComponentProps) {
  if (lang === "zh") {
    <div className="rounded-full bg-black">
      <div>立即</div>
      <div>购买</div>
    </div>;
  }

  return (
    <Link className={className} href="https://shops.haivivi.com/">
      <div className="flex h-[80px] w-[80px] flex-col items-center justify-center rounded-full bg-black">
        {lang === "zh" ? (
          <>
            <div>立即</div>
            <div>购买</div>
          </>
        ) : (
          <>
            <div>SHOP</div>
            <div>NOW</div>
          </>
        )}
      </div>
    </Link>
  );
}
