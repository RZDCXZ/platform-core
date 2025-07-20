import Image from "next/image";
import Link from "next/link";

import error404Image from "@/assets/images/landscape/error-404.svg";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Not Found",
};

function NotFoundPage() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center">
      { }
      <Image alt="error" src={error404Image} />
      <Button className="mt-5" color="primary">
        <Link href={routes.home.index.path}>返回首页</Link>
      </Button>
    </div>
  );
}

export default NotFoundPage;
