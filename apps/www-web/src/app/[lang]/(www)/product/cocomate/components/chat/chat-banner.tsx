import { ChatDesktop } from "./chat-desktop";
import { ChatMobile } from "./chat-mobile";

export function ChatBanner({ lang }: { lang: string }) {
  return (
    <>
      <ChatDesktop lang={lang} />
      <ChatMobile />
    </>
  );
}
