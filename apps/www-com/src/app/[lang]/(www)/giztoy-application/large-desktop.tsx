import { ApplicationDownload } from "src/components/application-download";

import { GiztoyApplicationTitle } from "./title";

import type { GiztoyApplicationPage } from "src/features/pms";

interface ComponentProps {
  giztoyData: GiztoyApplicationPage;
}

export default function GiztoyApplicationLargeDesktop({
  giztoyData,
}: ComponentProps) {
  return (
    <div className="screenDesktop:hidden h-[1024px] w-full text-black">
      <div className="bg-fill flex size-full items-center justify-center bg-[url('/assets/giztoy-application/desktop-bg-1920.png')] bg-center bg-no-repeat">
        <div className="flex flex-col items-center">
          <GiztoyApplicationTitle
            containerClassName="w-[1152px] mb-[112px]"
            logoClassName="mx-[32px]"
            logoHeight={100}
            logoWidth={300}
            slogan={giztoyData.slogan}
          />

          <ApplicationDownload
            androidHeight={80}
            androidUrl={giztoyData.download?.androidUrl || ""}
            androidWidth={191}
            appStoreHeight={80}
            appStoreWidth={200}
            containerClassName="w-[512px] h-[80px]"
            iosUrl={giztoyData.download?.iosUrl || ""}
            qrCodeUrl={
              giztoyData.qr?.downloadUrl || giztoyData.qr?.download || ""
            }
            qrSize={80}
          />
        </div>
      </div>
    </div>
  );
}
