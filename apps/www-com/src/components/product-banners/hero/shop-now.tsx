import Link from "next/link";
import { LANGUAGES } from "src/lib/i18n";

interface ComponentProps {
  lang?: string;
  className?: string;
}

export function ShopNow({ lang, className }: ComponentProps) {
  if (lang === LANGUAGES.ZH) {
    <div className="rounded-full bg-black">
      <div>立即</div>
      <div>购买</div>
    </div>;
  }

  return (
    <Link className={className} href="https://shops.haivivi.com/">
      <div className="flex h-[80px] w-[80px] flex-col items-center justify-center rounded-full bg-black">
        {lang === LANGUAGES.ZH ? (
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
