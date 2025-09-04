import { CertificationDesktop } from "./certification-desktop";
import { CertificationMobile } from "./certification-mobile";

export function CertificationBanner() {
  return (
    <>
      <CertificationDesktop />
      <CertificationMobile />
    </>
  );
}
