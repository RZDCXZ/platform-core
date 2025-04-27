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
      className={`w-full flex flex-col justify-center bg-white px-[24px] overflow-hidden ${className}`}
    >
      <div
        className="md-content font-poppins text-[16px] customMobile:text-[13px]"
        dangerouslySetInnerHTML={{ __html: contentWithAnchors }}
      />
    </div>
  );
}
