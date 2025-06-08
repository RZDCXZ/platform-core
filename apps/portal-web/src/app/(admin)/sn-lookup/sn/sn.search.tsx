"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import { NakedCard } from "@/components/card-container";
import { ControlledInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";

function SnSearch() {
  const [sn, setSn] = useState<string>("");
  const { handleHistoricalSearchSn } = useSnLookup();
  const [isError, setIsError] = useState(false);
  return (
    <NakedCard className="py-10! flex items-center justify-start gap-8">
      <Image src="/sn-frame.svg" alt="frame" width={260} height={193} />
      <div className="flex h-8 flex-col items-center justify-start gap-2">
        <div className="flex items-center justify-center gap-3">
          <ControlledInput
            onChange={(e) => {
              setIsError(false);
              setSn(e.target.value);
            }}
            placeholder="请输入 SN 号"
            allowClear
            classNames={{
              wrapper: "lg:w-[480px]",
            }}
            value={sn}
            prefix={<Search size={16} className="text-foreground" />}
          />
          <Button
            className="rounded-lg text-xs"
            disabled={!sn}
            onClick={() => {
              try {
                handleHistoricalSearchSn(sn);
              } catch {
                setIsError(true);
              }
            }}
          >
            <Search size={16} />
            检索
          </Button>
        </div>
        {isError ? (
          <span className="text-error text-sm">设备 SN 格式错误</span>
        ) : null}
      </div>
    </NakedCard>
  );
}

export { SnSearch };
