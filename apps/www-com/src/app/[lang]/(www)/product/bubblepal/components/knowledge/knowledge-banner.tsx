import { ProductKnowledgeDesktop } from "./knowledge-desktop";
import { ProductKnowledgeMobile } from "./knowledge-mobile";

export function ProductKnowledgeBanner({ dict }: { dict: any }) {
  return (
    <>
      <ProductKnowledgeDesktop dict={dict} />
      <ProductKnowledgeMobile />
    </>
  );
}
