import {
  ApplicationDownload,
  ApplicationMaterial,
  ApplicationQr,
} from "src/features/application/type";
import { ApplicationDownloadDesktop } from "./desktop-application-download";
import { ApplicationDownloadMobile } from "./mobile-application-download";

interface DownloadBannerProps {
  download?: ApplicationDownload;
  qr?: ApplicationQr;
  material?: ApplicationMaterial;
}
export function ApplicationDownloadBanner({
  download,
  qr,
  material,
}: DownloadBannerProps) {
  return (
    <>
      <ApplicationDownloadDesktop
        download={download}
        qr={qr}
        material={material}
      />
      <ApplicationDownloadMobile
        download={download}
        qr={qr}
        material={material}
      />
    </>
  );
}
