"use client";

import { Card, CardBody } from "@repo/ui/cards";
import { Carousel, CarouselItem } from "@repo/ui/carousel";
import { cn } from "@repo/ui/helpers";

interface AdCardProps {
  images: string[];
  className?: string;
}

export function AdCard({ images, className }: AdCardProps) {
  return (
    <Card
      className={cn("overflow-hidden border-none", className)}
      data-cy="ad-card"
    >
      <CardBody className="relative size-full !p-0">
        <Carousel
          autoplay
          dots
          dotsClass="slick-dots absolute !bottom-1 !text-lg"
        >
          {images.map((image, index) => (
            <CarouselItem
              className="relative h-[200px]"
              key={`${index + 1}`}
              src={image}
            />
          ))}
        </Carousel>
      </CardBody>
    </Card>
  );
}
