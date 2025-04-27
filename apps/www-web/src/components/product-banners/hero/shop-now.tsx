import Link from "next/link";

interface ComponentProps {
  lang?: string;
  className?: string;
}

export function ShopNow({ lang, className }: ComponentProps) {
  if (lang === "zh") {
    <div className="bg-black rounded-full">
      <div>立即</div>
      <div>购买</div>
    </div>;
  }

  return (
    <Link className={className} href="https://shops.haivivi.com/">
      <div className="bg-black rounded-full w-[80px] h-[80px] flex flex-col items-center justify-center">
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
