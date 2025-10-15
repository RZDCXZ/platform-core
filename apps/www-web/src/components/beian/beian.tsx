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
      {host ? (
        <div className="mt-2 flex justify-start text-xs leading-normal">
          <a
            className="hover:!text-white"
            href="https://beian.miit.gov.cn/"
            rel="noopener"
            target="_blank"
          >
            粤ICP备2024162626号-2
          </a>
          <span className="ml-2">跃然创新官网</span>
        </div>
      ) : null}
    </>
  );
}
