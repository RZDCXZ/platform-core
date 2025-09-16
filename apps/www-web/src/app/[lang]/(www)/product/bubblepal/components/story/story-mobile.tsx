"use client";

import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { ContextGrid, WaveButton } from "./animations";

interface ComponentProps {
  dict: any;
}
const delay = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
export function ProductStoryMobile({ dict }: ComponentProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(732);

  const [tab1, setTab1] = useState(false);
  const [tab2, setTab2] = useState(false);
  const [pop1, setPop1] = useState(false);
  const [pop2, setPop2] = useState(false);
  const [pop3, setPop3] = useState(false);
  const [pop4, setPop4] = useState(false);
  const [pop5, setPop5] = useState(false);
  const [pop6, setPop6] = useState(false);
  const [moving1, setMoving1] = useState(false);
  const [moving2, setMoving2] = useState(false);
  const [moving3, setMoving3] = useState(false);

  useEffect(() => {
    async function runAnimationSequence() {
      setPop1(false);
      setPop2(false);
      setPop3(false);
      setPop4(false);
      setPop5(false);
      setPop6(false);
      setMoving1(false);
      setMoving2(false);
      setMoving3(false);
      // sequence
      await delay(500);
      setTab1(true);
      setPop1(true);
      await delay(200);
      setPop2(true);
      await delay(200);
      setPop3(true);
      await delay(200);
      setMoving1(true);
      lang === LANGUAGES.EN ? await delay(4500) : await delay(3000);
      await delay(1000);
      setMoving1(false);
      setTab1(false);
      setPop1(false);
      setPop2(false);
      setPop3(false);
      await delay(500);
      setTab2(true);
      setPop4(true);
      await delay(200);
      setPop5(true);
      await delay(200);
      setPop6(true);
      await delay(200);
      setMoving2(true);
      lang === LANGUAGES.EN ? await delay(6000) : await delay(3000);
      await delay(1000);
      setMoving2(false);
      await delay(200);
      setMoving3(true);
      lang === LANGUAGES.EN ? await delay(7800) : await delay(4000);
      setTab2(false);
      setPop4(false);
      setPop5(false);
      setPop6(false);
      setMoving3(false);
    }

    runAnimationSequence();
    const interval = setInterval(
      async () => {
        await runAnimationSequence();
      },
      lang === LANGUAGES.EN ? 23000 : 14000,
    );

    return () => {
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
  }, []);

  useEffect(() => {
    setBannerHeight(732 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start text-[13px] font-light leading-[18px] text-black"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-16 shrink-0" />
        {lang === LANGUAGES.EN ? (
          <>
            <div className="flex h-14 w-full items-end justify-center">
              <MagicWords
                className="flex items-center justify-center"
                delay={0.05}
                fontSize={24}
                fromColor="black"
                lineHeight={30}
                text="Create"
              />
              <div className="w-1" />
              <MagicWords
                className="-mb-2 flex items-center justify-center"
                delay={0.05}
                displayType="block"
                fontFamily="Caveat"
                fontSize={40}
                lineHeight={56}
                text="Amazing Stories"
                totalDelay={0.35}
              />
            </div>
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="together"
              totalDelay={1.1}
            />
            <div className="h-2 shrink-0" />
            <div>BubblePal can not only tell you moving stories</div>
            <div>but also &quot;interact the story&quot; with you</div>
            <div>and participate in the creation of the story.</div>
          </>
        ) : (
          <>
            <div className="flex h-14 w-full items-end justify-center">
              <MagicWords
                className="flex items-center justify-center"
                delay={0.05}
                displayType="linear"
                fontFamily="Muyao"
                fontSize={50}
                lineHeight={50}
                marginX="-4"
                text="好故事"
              />
              <div className="w-1" />
              <MagicWords
                className="mb-1 flex items-center justify-center font-bold"
                delay={0.05}
                fontSize={30}
                fromColor="black"
                lineHeight={40}
                text="要和你一起讲"
                totalDelay={0.2}
              />
            </div>
            <div className="h-2 shrink-0" />
            <div>BubblePal 不仅可以为你讲述动人的故事，</div>
            <div>更能与你一起「互动故事」，</div>
            <div>一同参与故事的创作。</div>
          </>
        )}

        <div className="h-6 shrink-0" />
        <div className='relative h-[440px] w-[380px] rounded-[20px] bg-[url("/assets/product-story-mobile-banner-bg.svg")] bg-cover bg-center bg-no-repeat'>
          <div className="absolute bottom-10 right-16 size-9">
            <WaveButton shouldAnimate={tab1} size={36} stroke={1} />
          </div>
          <div className="absolute bottom-32 left-[136px] size-9">
            <WaveButton shouldAnimate={tab2} size={36} stroke={1} />
          </div>
          <div
            className={`absolute right-[99px] top-[147px] size-[10px] rounded-full border border-white ${pop1 ? "opacity-100" : "opacity-0"}`}
          />
          <div
            className={`absolute bottom-[243px] left-[122px] size-[10px] rounded-full border border-white ${pop4 ? "opacity-100" : "opacity-0"}`}
          />
          <div
            className={`absolute right-[119px] top-[133px] size-[14px] rounded-full border border-white ${pop2 ? "opacity-100" : "opacity-0"}`}
          />
          <div
            className={`absolute bottom-[257px] left-[142px] size-[14px] rounded-full border border-white ${pop5 ? "opacity-100" : "opacity-0"}`}
          />
          <div
            className={`absolute right-[138px] top-[115px] size-[18px] rounded-full border border-white ${pop3 ? "opacity-100" : "opacity-0"}`}
          />
          <div
            className={`absolute bottom-[271px] left-[162px] size-[18px] rounded-full border border-white ${pop6 ? "opacity-100" : "opacity-0"}`}
          />

          <div
            className={`absolute left-1/2 top-[55px] -translate-x-1/2 ${moving1 ? "opacity-100" : "opacity-0"}`}
          >
            <ContextGrid
              className={`${lang === LANGUAGES.EN ? "font-loveya" : "font-kaisei"} text-base leading-5 text-white`}
              context={
                lang === LANGUAGES.EN
                  ? "Can we tell a story\nabout space exploration\ntonight?"
                  : dict["Product Stories Dialog 1"]
              }
              isMoving={moving1}
            />
          </div>
          <div
            className={`absolute left-1/2 top-9 -translate-x-1/2 ${moving2 ? "opacity-100" : "opacity-0"}`}
          >
            <ContextGrid
              className={`${lang === LANGUAGES.EN ? "font-loveya" : "font-kaisei"} text-base leading-5 text-white`}
              context={
                lang === LANGUAGES.EN
                  ? 'Of course!\nIn the far outer space,\nthere is a mysterious planet\ncalled the "Valley of Stars".'
                  : dict["Product Stories Dialog 2"]
              }
              isMoving={moving2}
            />
          </div>
          <div
            className={`absolute left-1/2 top-9 -translate-x-1/2 ${moving3 ? "opacity-100" : "opacity-0"}`}
          >
            <ContextGrid
              className={`${lang === LANGUAGES.EN ? "font-loveya" : "font-kaisei"} text-base leading-5 text-white`}
              context={
                lang === LANGUAGES.EN
                  ? "On this planet,\nthere is a special kind of\nstarlight flower that glows at night,\nilluminating the entire planet."
                  : dict["Product Stories Dialog 3"]
              }
              isMoving={moving3}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
