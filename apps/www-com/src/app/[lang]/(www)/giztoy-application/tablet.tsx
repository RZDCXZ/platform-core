import { ApplicationDownload } from "src/components/application-download";
import type { GiztoyApplicationPage } from "src/features/pms";

import { GiztoyApplicationTitle } from "./title";

interface ComponentProps {
  giztoyData: GiztoyApplicationPage;
}

export default function GiztoyApplicationTablet({
  giztoyData,
}: ComponentProps) {
  return (
    <div className="screenLargeMobile:block hidden w-full h-[1024px] text-black">
      <div className="w-full h-full bg-[url('/assets/giztoy-application/tablet-bg-1060.png')] bg-no-repeat bg-fill bg-center flex justify-center items-center">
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
            androidUrl={giztoyData?.download?.androidUrl || ""}
            androidWidth={191}
            appStoreHeight={80}
            appStoreWidth={200}
            containerClassName="w-[512px] h-[80px]"
            iosUrl={giztoyData?.download?.iosUrl || ""}
            qrCodeUrl={
              giztoyData?.qr?.downloadUrl || giztoyData?.qr?.download || ""
            }
            qrSize={80}
          />
        </div>
      </div>
    </div>
  );
}
