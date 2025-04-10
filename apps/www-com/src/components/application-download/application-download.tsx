import Image from "next/image";

import { cn } from "src/lib/utils";

import { ExternalLink } from "../external-link";

interface ApplicationDownloadProps {
  containerClassName?: string;
  qrCodeUrl?: string;
  qrSize: number;
  iosUrl?: string;
  appStoreWidth: number;
  appStoreHeight: number;
  androidUrl?: string;
  androidWidth: number;
  androidHeight: number;
}

export function ApplicationDownload({
  containerClassName,
  qrCodeUrl,
  qrSize,
  iosUrl,
  appStoreWidth,
  appStoreHeight,
  androidUrl,
  androidWidth,
  androidHeight,
}: ApplicationDownloadProps) {
  return (
    <div
      className={cn("flex justify-between items-center", containerClassName)}
    >
      <div
        className={cn("relative flex items-center group", {
          "cursor-pointer": Boolean(qrCodeUrl),
        })}
        style={{ width: qrSize, height: qrSize }}
      >
        <Image
          alt="qrcode"
          className="w-full h-full"
          height={qrSize}
          src="/assets/mobile/qrcode-new.svg"
          width={qrSize}
        />
        {qrCodeUrl ? (
          <div className="hidden group-hover:block absolute screenMobile:left-0 -left-[38px] -top-[146px] bg-white p-4 w-[136px] h-[136px] rounded-md cancelDownload shadow">
            <Image
              alt="qrcode-download"
              className="fill-[#2CADE4]"
              height={104}
              src={qrCodeUrl}
              width={104}
            />
            <div className="absolute left-[56px] bottom-[-6px] w-5 h-5 bg-white rotate-45" />
          </div>
        ) : null}
      </div>

      {iosUrl ? (
        <a className="cancelDownload" href={iosUrl}>
          <Image
            alt="comment"
            height={appStoreHeight}
            src="/assets/mobile/appstore-new.svg"
            width={appStoreWidth}
          />
        </a>
      ) : (
        <Image
          alt="comment"
          height={appStoreHeight}
          src="/assets/mobile/appstore-new.svg"
          width={appStoreWidth}
        />
      )}

      {androidUrl ? (
        <ExternalLink className="cancelDownload" href={androidUrl}>
          <Image
            alt="comment"
            height={androidHeight}
            src="/assets/mobile/android-new.svg"
            width={androidWidth}
          />
        </ExternalLink>
      ) : (
        <Image
          alt="comment"
          height={androidHeight}
          src="/assets/mobile/android-new.svg"
          width={androidWidth}
        />
      )}
    </div>
  );
}
