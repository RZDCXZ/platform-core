import { ChatDesktop } from "./chat-desktop";
import { ChatMobile } from "./chat-mobile";

export function ChatBanner() {
  return (
    <>
      <ChatDesktop />
      <ChatMobile />
    </>
  );
}
