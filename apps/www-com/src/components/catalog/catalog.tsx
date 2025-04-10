"use client";
export interface Anchor {
  id: string;
  title: string;
  children?: Anchor[];
}

function scrollToAnchor(id: string) {
  const element = document.getElementById(id);
  if (element) {
    const headerHeight = 60;
    const offsetTop = element.offsetTop - headerHeight;
    window.scrollTo({
      top: offsetTop,
      behavior: "smooth",
    });
  }
}

// Assuming an anchor link triggers this function onClick
function handleAnchorClick(id: string) {
  scrollToAnchor(id);
}

function RenderMenu({ items, depth = 0 }: { items: Anchor[]; depth?: number }) {
  return (
    <ul className={`pl-${depth * 4} list-none`}>
      {items.map((item) => (
        <li className="py-1" key={item.id}>
          <div
            className={`${depth ? "text-gray-700" : "font-semibold text-[15px]"} hover:cursor-pointer hover:text-[#2CADE4]`}
            onClick={() => {
              handleAnchorClick(item.id);
            }}
          >
            {item.title}
          </div>
          {item.children ? (
            <RenderMenu depth={depth + 1} items={item.children} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export interface CatalogProps {
  anchors: Anchor[];
  className?: string;
}
export function Catalog({ anchors, className }: CatalogProps) {
  return (
    <div className={className}>
      <RenderMenu items={anchors} />
    </div>
  );
}
