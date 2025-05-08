import { ApplicationDownload } from "src/components/application-download";

import { GiztoyApplicationTitle } from "./title";

import type { GiztoyApplicationPage } from "src/features/pms";

interface ComponentProps {
  giztoyData: GiztoyApplicationPage;
}

export default function GiztoyApplicationMobile({
  giztoyData,
}: ComponentProps) {
  const renderSlogan = () => {
    if (giztoyData.slogan === "Unlocking the future of play") {
      return (
        <span>
          Unlocking
          <br />
          the future of play
        </span>
      );
    } else if (giztoyData.slogan === "解锁玩乐新纪元") {
      return (
        <span>
          解锁玩乐
          <br />
          新纪元
        </span>
      );
    }
    return giztoyData.slogan;
  };
  return (
    <div className="screenMobile:block hidden h-[1024px] w-full text-black">
      <div className="bg-fill flex size-full items-center justify-center bg-[url('/assets/giztoy-application/mobile-bg-640.png')] bg-center bg-no-repeat">
        <div className="flex flex-col items-center">
          <GiztoyApplicationTitle
            containerClassName="w-[390px] mb-[64px] flex-col"
            logoClassName="my-[8px]"
            logoHeight={80}
            logoWidth={240}
            slogan={renderSlogan()}
            sloganClassName="text-[30px] leading-[40px] text-center"
          />

          <ApplicationDownload
            androidHeight={64}
            androidUrl={giztoyData.download?.androidUrl || ""}
            androidWidth={150}
            appStoreHeight={64}
            appStoreWidth={160}
            containerClassName="w-[390px] h-[64px]"
            iosUrl={giztoyData.download?.iosUrl || ""}
            qrCodeUrl={
              giztoyData.qr?.downloadUrl || giztoyData.qr?.download || ""
            }
            qrSize={64}
          />
        </div>
      </div>
    </div>
  );
}
