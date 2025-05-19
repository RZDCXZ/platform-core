"use client";

import { useState } from "react";

import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import { ControlledInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";

function SnSearch() {
  const [sn, setSn] = useState<string>("");
  const { handleHistoricalSearchSn } = useSnLookup();
  const [isError, setIsError] = useState(false);
  return (
    <div className="flex items-center justify-center">
      <div className="flex h-8 flex-col items-center justify-start gap-2">
        <div className="flex items-center justify-center gap-2">
          <ControlledInput
            onChange={(e) => {
              setIsError(false);
              setSn(e.target.value);
            }}
            placeholder="请输入 SN 号"
            allowClear
            className={{
              wrapper: "lg:w-[512px]",
            }}
            value={sn}
          />
          <Button
            color="primary"
            disabled={!sn}
            onClick={() => {
              try {
                handleHistoricalSearchSn(sn);
              } catch (error) {
                setIsError(true);
              }
            }}
            size="lg"
          >
            检索
          </Button>
        </div>
        {isError ? (
          <span className="text-error text-[14px]">设备 SN 格式错误</span>
        ) : null}
      </div>
    </div>
  );
}

export { SnSearch };
