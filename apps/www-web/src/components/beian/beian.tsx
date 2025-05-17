/* eslint-disable @typescript-eslint/prefer-optional-chain -- 历史遗留问题 */
"use client";

import { useEffect, useState } from "react";

export function Beian() {
  const [host, setHost] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  return (
    <>
      {host && host.includes(".cn") ? (
        <>
          <a
            className="mt-6 flex justify-start hover:text-white"
            href="https://beian.miit.gov.cn/"
            rel="noopener"
            target="_blank"
          >
            粤ICP备2024162626号-2
          </a>
          <div className="ml-2">跃然创新官网</div>
        </>
      ) : null}
    </>
  );
}
