import Image from "next/image";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Not Found",
};

function NotFoundPage() {
  return (
    <Image
      className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      alt="error"
      width={750}
      height={500}
      src="/assets/error-404.svg"
    />
  );
}

export default NotFoundPage;
