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
      className={`flex flex-col justify-center bg-white ${className} w-full overflow-hidden px-[24px]`}
    >
      <div
        className="md-content font-poppins customMobile:text-[13px] text-[16px]"
        dangerouslySetInnerHTML={{ __html: contentWithAnchors }}
      />
    </div>
  );
}
