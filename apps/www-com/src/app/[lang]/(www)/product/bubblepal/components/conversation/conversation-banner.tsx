import { ProductConversationDesktop } from "./conversation-desktop";
import { ProductConversationMobile } from "./conversation-mobile";

export function ProductConversationBanner() {
  return (
    <>
      <ProductConversationDesktop />
      <ProductConversationMobile />
    </>
  );
}
