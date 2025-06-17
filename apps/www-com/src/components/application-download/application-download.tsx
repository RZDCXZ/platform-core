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
      className={cn("flex items-center justify-between", containerClassName)}
    >
      <div
        className={cn("group relative flex items-center", {
          "cursor-pointer": Boolean(qrCodeUrl),
        })}
        style={{ width: qrSize, height: qrSize }}
      >
        <Image
          alt="qrcode"
          className="size-full"
          height={qrSize}
          src="/assets/mobile/qrcode-new.svg"
          width={qrSize}
        />
        {qrCodeUrl ? (
          <div className="screenMobile:left-0 cancelDownload absolute -left-[38px] -top-[146px] hidden size-[136px] rounded-md bg-white p-4 shadow-sm group-hover:block">
            <Image
              alt="qrcode-download"
              className="fill-[#2CADE4]"
              height={104}
              src={qrCodeUrl}
              width={104}
            />
            <div className="absolute bottom-[-6px] left-[56px] size-5 rotate-45 bg-white" />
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
