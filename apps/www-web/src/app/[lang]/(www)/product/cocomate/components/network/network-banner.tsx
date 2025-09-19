import { NetworkDesktop } from "./network-desktop";
import { NetworkMobile } from "./network-mobile";

export function NetworkBanner() {
  return (
    <>
      <NetworkDesktop />
      <NetworkMobile />
    </>
  );
}
