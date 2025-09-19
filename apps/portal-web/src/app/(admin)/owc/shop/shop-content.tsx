"use client";

import {
  OWCContent,
  OWCContentType,
} from "@/app/(admin)/owc/components/owc-content";

import { ShopLinks } from "./shop-links";

export function ShopContent() {
  const content: OWCContentType[] = [
    { key: "shop-links", title: "shop链接", children: <ShopLinks /> },
  ];

  return <OWCContent content={content} />;
}
