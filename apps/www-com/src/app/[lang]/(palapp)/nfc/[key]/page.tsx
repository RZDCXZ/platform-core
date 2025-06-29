import { redirect } from "next/navigation";
import NFCContent from "src/components/palapp/nfc/nfc-content";
import NFCFooter from "src/components/palapp/nfc/nfc-footer";
import NFCHeader from "src/components/palapp/nfc/nfc-header";
import { getTrigger } from "src/features/pal";

interface NFCPageProps {
  params: Promise<{
    lang: string;
    key: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function NFCPage(props: NFCPageProps) {
  const params = await props.params;

  const { lang, key } = params;

  const res = await getTrigger(key);
  if (!res?.data.websiteSettings) {
    return redirect("/");
  }
  const {
    websiteSettings: { h201, redirectTo, type },
  } = res.data;

  if (type === "REDIRECT") {
    if (redirectTo) {
      return redirect(redirectTo);
    }
    return redirect("/");
  }

  if (!h201) {
    return redirect("/");
  }

  const { buyLink, character, signature, audioUrl } = h201;

  return (
    <div
      className="fixed inset-0 w-screen overflow-hidden"
      style={{
        height: "100dvh", // 新标准动态视口高度，fallback到100vh
        minHeight: "-webkit-fill-available", // WebKit修复
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
          @media (max-width: 319px) {
            .nfc-outer-container {
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
            }
          }
        `,
        }}
      />

      <div className="nfc-outer-container h-full w-full">
        <div className="bg-top-right customMobile:bg-size-[840px_444px] broad:bg-size-[1728px_888px] customMobile:bg-position-[10%_10%] broad:bg-position-[-50%_10%] desktop:bg-position-[calc(50%+594px)_10%]! flex h-full w-full min-w-[320px] max-w-[100vw] flex-col bg-[url('/assets/nfc/bg.svg')] bg-fixed bg-no-repeat">
          {/* 固定Header高度 */}
          <div className="flex-shrink-0">
            <NFCHeader />
          </div>

          {/* 中间可滚动区域 - 计算剩余高度 */}
          <div className="min-h-0 w-full flex-1 overflow-y-scroll px-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex min-h-full max-w-[100vw] items-center justify-center overflow-hidden">
              <NFCContent
                character={character}
                signature={signature}
                audioUrl={audioUrl}
                lang={lang}
              />
            </div>
          </div>

          {/* 固定Footer高度 */}
          <div className="h-[110px] flex-shrink-0">
            <NFCFooter lang={lang} buyLink={buyLink} />
          </div>
        </div>
      </div>
    </div>
  );
}
