import { ProductKnowledge } from "./knowledge-desktop";
import { ProductKnowledgeMobile } from "./knowledge-mobile";

export function ProductKnowledgeBanner() {
  return (
    <>
      <ProductKnowledge />
      <ProductKnowledgeMobile />
    </>
  );
}
