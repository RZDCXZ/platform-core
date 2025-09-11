import { NetworkDesktop } from "./network-desktop";
import { NetworkMobile } from "./network-mobile";

export function NetworkBanner({ lang }: { lang: string }) {
  return (
    <>
      <NetworkDesktop lang={lang} />
      <NetworkMobile />
    </>
  );
}
