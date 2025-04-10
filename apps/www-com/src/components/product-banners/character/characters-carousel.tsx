import React, { useMemo, useRef } from "react";

import Image from "next/image";

import styles from "./character-carousel.module.css"; // 引入CSS模块

interface CharacterCarouselProps {
  images: string[];
  direction?: "left" | "right";
  mobile?: boolean;
}

function repeatArray<T>(array: T[], times: number): T[] {
  let result: T[] = [];
  for (let i = 0; i < times; i++) {
    result = result.concat(array);
  }
  return result;
}

function CharacterCarousel({
  images,
  direction = "left",
  mobile = false,
}: CharacterCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);

  const imageList = useMemo(() => {
    if (images.length > 80) {
      return [...images, ...images];
    }
    let quotient = Math.ceil(80 / images.length);
    quotient = quotient % 2 === 1 ? quotient + 1 : quotient;
    return repeatArray(images, quotient);
  }, [images]);
  const duration = useMemo(() => imageList.length, [imageList]);

  return (
    <div
      className={`relative w-full ${mobile ? "h-[88px]" : " h-[184px]"} whitespace-nowrap`}
    >
      <div
        className={`absolute ${direction === "left" ? "left-[-2000px]" : "right-[-2000px]"} overflow-hidden flex justify-center items-center`}
      >
        <div
          className={` ${styles.carousel} ${direction === "left" ? styles.scrollLeft : styles.scrollRight}`}
          ref={carouselRef}
          style={{ animationDuration: `${duration}s`, animationDelay: "1s" }}
        >
          {imageList.map((image, index) => (
            <div
              className={`${mobile ? "w-[88px] h-[88px] p-1" : "w-[184px] h-[184px] p-4"} flex box-border justify-center items-center `}
              key={index}
            >
              <Image
                alt={`Icon ${index}-1`}
                className="w-full h-full"
                height={140}
                src={image}
                width={140}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CharacterCarousel;
