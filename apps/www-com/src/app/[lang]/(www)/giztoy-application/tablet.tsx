import { ApplicationDownload } from "src/components/application-download";

import { GiztoyApplicationTitle } from "./title";

import type { GiztoyApplicationPage } from "src/features/pms";

interface ComponentProps {
  giztoyData: GiztoyApplicationPage;
}

export default function GiztoyApplicationTablet({
  giztoyData,
}: ComponentProps) {
  return (
    <div className="screenLargeMobile:block hidden h-[1024px] w-full text-black">
      <div className="bg-fill flex size-full items-center justify-center bg-[url('/assets/giztoy-application/tablet-bg-1060.png')] bg-center bg-no-repeat">
        <div className="flex flex-col items-center">
          <GiztoyApplicationTitle
            containerClassName="w-[580px] mb-[80px] flex-col"
            logoClassName="my-[8px]"
            logoHeight={100}
            logoWidth={300}
            slogan={giztoyData.slogan}
            sloganClassName="text-[40px] leading-[60px]"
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
