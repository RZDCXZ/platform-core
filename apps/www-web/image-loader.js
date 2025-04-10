"use client";

import { startsWith } from "lodash";

export default function myImageLoader({ src, width, quality }) {
  if (!startsWith("http") || startsWith("https://minio-api")) {
    return `${src}?w=${width}&q=${quality || 75}`;
  }
  return src;
}
