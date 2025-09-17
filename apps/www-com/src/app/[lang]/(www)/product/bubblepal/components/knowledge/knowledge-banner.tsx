import { ProductKnowledgeDesktop } from "./knowledge-desktop";
import { ProductKnowledgeMobile } from "./knowledge-mobile";

export function ProductKnowledgeBanner() {
  return (
    <>
      <ProductKnowledgeDesktop />
      <ProductKnowledgeMobile />
    </>
  );
}
