import React, {
  CSSProperties,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";
import { cn } from "src/lib/utils";
export const usePrevNextButtons = (emblaApi: any) => {
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);

  const onPrevButtonClick = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollPrev();
  }, [emblaApi]);

  const onNextButtonClick = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollNext();
  }, [emblaApi]);

  const onSelect = useCallback((emblaApi: any) => {
    setPrevBtnDisabled(!emblaApi.canScrollPrev());
    setNextBtnDisabled(!emblaApi.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onSelect(emblaApi);
    emblaApi.on("reInit", onSelect).on("select", onSelect);
  }, [emblaApi, onSelect]);

  return {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  };
};

export function PrevButton(props: {
  children?: React.ReactNode;
  onClick: () => void;
  disabled: boolean;
  className?: string;
  style?: CSSProperties;
  svg?: ReactNode;
}) {
  const { children, className, svg, ...restProps } = props;

  return (
    <button
      className={cn("embla__button embla__button--prev", className)}
      {...restProps}
    >
      <div className="m-1 flex size-[60px] items-center justify-center rounded-full bg-black hover:bg-[#2CADE4]">
        {svg ? (
          svg
        ) : (
          <svg
            fill="none"
            height="30"
            viewBox="-3 -3 21 21"
            width="30"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1.5 4.41071C-0.499997 5.56541 -0.499999 8.45216 1.5 9.60686L8.25 13.504C10.25 14.6587 12.75 13.2153 12.75 10.9059L12.75 3.11167C12.75 0.802274 10.25 -0.641102 8.25 0.513598L1.5 4.41071Z"
              fill="white"
            />
          </svg>
        )}
      </div>
      {children}
    </button>
  );
}

export function NextButton(props: {
  children?: React.ReactNode;
  onClick: () => void;
  disabled: boolean;
  className?: string;
  style?: CSSProperties;
  svg?: ReactNode;
}) {
  const { children, className, svg, ...restProps } = props;

  return (
    <button
      className={cn("embla__button embla__button--next", className)}
      {...restProps}
    >
      <div className="m-1 flex size-[60px] items-center justify-center rounded-full bg-black hover:bg-[#2CADE4]">
        {svg ? (
          svg
        ) : (
          <svg
            fill="none"
            height="30"
            viewBox="-5 -3 21 21"
            width="30"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M11.5 4.41071C13.5 5.56541 13.5 8.45216 11.5 9.60686L4.75 13.504C2.75 14.6587 0.249999 13.2153 0.249999 10.9059L0.25 3.11167C0.25 0.802274 2.75 -0.641102 4.75 0.513598L11.5 4.41071Z"
              fill="white"
            />
          </svg>
        )}
      </div>
      {children}
    </button>
  );
}
