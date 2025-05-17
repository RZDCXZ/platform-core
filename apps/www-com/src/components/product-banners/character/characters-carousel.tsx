import Image from "next/image";
import React, { useMemo, useRef } from "react";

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
      className={`relative w-full ${mobile ? "h-[88px]" : "h-[184px]"} whitespace-nowrap`}
    >
      <div
        className={`absolute ${direction === "left" ? "left-[-2000px]" : "right-[-2000px]"} flex items-center justify-center overflow-hidden`}
      >
        <div
          className={` ${styles.carousel} ${direction === "left" ? styles.scrollLeft : styles.scrollRight}`}
          ref={carouselRef}
          style={{ animationDuration: `${duration}s`, animationDelay: "1s" }}
        >
          {imageList.map((image, index) => (
            <div
              className={`${mobile ? "size-[88px] p-1" : "size-[184px] p-4"} box-border flex items-center justify-center`}
              key={`${index + 1}`}
            >
              <Image
                alt={`Icon ${index}-1`}
                className="size-full"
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
