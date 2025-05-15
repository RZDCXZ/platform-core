"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, type JSX } from "react";

import error403Image from "@/assets/images/landscape/error-403.svg";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/route";

function ForbiddenPage(): JSX.Element {
  useEffect(() => {
    document.title = "Forbidden - Haivivi Portal";
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center">
      {/* eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Nextjs 框架的原因（https://duncanleung.com/next-js-typescript-svg-any-module-declaration/），暂时忽略 */}
      <Image alt="error" src={error403Image} />
      <Link href={routes.home.index.path}>
        <Button className="mt-5" color="primary">
          返回首页
        </Button>
      </Link>
    </div>
  );
}

export default ForbiddenPage;
