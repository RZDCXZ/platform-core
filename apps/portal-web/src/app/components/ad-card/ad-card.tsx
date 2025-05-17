"use client";

import { cn } from "@repo/ui/helpers";
import Autoplay from "embla-carousel-autoplay";
import Image from "next/image";
import React from "react";

import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface AdCardProps {
  images: string[];
  className?: string;
}

export function AdCard({ images, className }: AdCardProps) {
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: true }),
  );
  return (
    <Card
      className={cn("overflow-hidden border-none", className)}
      data-cy="ad-card"
    >
      <CardContent className="relative size-full !p-0">
        <Carousel
          plugins={[plugin.current]}
          className="w-full"
          onMouseEnter={plugin.current.stop}
          onMouseLeave={plugin.current.reset}
        >
          <CarouselContent>
            {images.map((image, index) => (
              <CarouselItem key={image} className="relative h-[200px]">
                <Image
                  src={image}
                  alt={`slide-${index}`}
                  fill
                  className="object-cover"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </CardContent>
    </Card>
  );
}
