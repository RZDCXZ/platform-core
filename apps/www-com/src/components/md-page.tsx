import { findMdTitles, generateAnchors } from "src/lib/md";

interface ComponentProps {
  content: string;
  className?: string;
}

export default function MdPage({ content, className = "" }: ComponentProps) {
  const titles = findMdTitles(content);
  const ids = titles.map((_, index) => `content-${index}`);
  const contentWithAnchors = generateAnchors(content, ids);

  return (
    <div
      className={`flex w-full flex-col justify-center overflow-hidden bg-white px-[24px] ${className}`}
    >
      <div
        className="md-content font-poppins customMobile:text-[13px] text-[16px]"
        dangerouslySetInnerHTML={{ __html: contentWithAnchors }}
      />
    </div>
  );
}
