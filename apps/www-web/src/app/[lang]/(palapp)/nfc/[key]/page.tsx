import { redirect } from "next/navigation";
import NFCContent from "src/components/palapp/nfc/nfc-content";
import NFCFooter from "src/components/palapp/nfc/nfc-footer";
import NFCHeader from "src/components/palapp/nfc/nfc-header";
import { AudioProvider } from "src/contexts/audio-context";
import { getTrigger } from "src/features/pal";

import type { Viewport } from "next";

interface NFCPageProps {
  params: Promise<{
    lang: string;
    key: string;
  }>;
}

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  userScalable: false,
};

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
    <div className="broad:bg-[position:calc(350px+(100vw-1400px)/2)_25%] h-viewport relative w-screen overflow-x-auto overflow-y-hidden bg-[url('/assets/nfc/bg.svg')] bg-[length:clamp(437px,85vw,1172px)_clamp(319px,62vw,856px)] bg-fixed bg-[position:25vw_25%] bg-no-repeat">
      <style
        dangerouslySetInnerHTML={{
          __html: `
          @media (max-width: 430px) and (min-width: 320px) {
            html {
              font-size: clamp(11.63px, 3.72vw, 16px);
            }
          }
          @media (max-width: 319px) {
            html {
              font-size: 11.63px;
            }
          }
          html, body {
            overscroll-behavior: none;
            -webkit-text-size-adjust: 100% !important;
            text-size-adjust: 100% !important;
            -moz-text-size-adjust: 100% !important;
            height: var(--viewport-height);
          }
          .h-viewport {
            height: var(--viewport-height);
          }
        `,
        }}
      />
      <AudioProvider>
        <div className="flex h-full w-full min-w-[320px] flex-col items-center gap-10 overflow-y-auto">
          <NFCHeader />
          <div className="[@media(min-aspect-ratio:430/816)]:pb-32 pt-18 pb-38 flex w-full flex-1 items-center justify-center">
            <NFCContent
              character={character}
              signature={signature}
              audioUrl={audioUrl}
              lang={lang}
            />
          </div>
          <NFCFooter lang={lang} buyLink={buyLink} />
        </div>
      </AudioProvider>
    </div>
  );
}
