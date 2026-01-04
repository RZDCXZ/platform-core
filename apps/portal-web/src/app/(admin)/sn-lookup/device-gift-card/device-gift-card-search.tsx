"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import { NakedCard } from "@/components/card-container";
import { ControlledInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";

function DeviceGiftCardSearch() {
  const [deviceGiftCardCode, setDeviceGiftCardCode] = useState<string>("");
  const { handleHistoricalSearchDeviceGiftCardCode } = useSnLookup();
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  return (
    <NakedCard className="py-10! flex items-center justify-start gap-8">
      <Image src="/sn-frame.svg" alt="frame" width={260} height={193} />
      <form
        className="flex h-8 flex-col items-center justify-start gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await handleHistoricalSearchDeviceGiftCardCode(deviceGiftCardCode);
          } catch (error) {
            setIsError(true);
            setErrorMessage(
              error instanceof Error ? error.message : "设备礼品卡code错误",
            );
          }
        }}
      >
        <div className="flex items-center justify-center gap-3">
          <ControlledInput
            onChange={(e) => {
              setIsError(false);
              setErrorMessage("");
              setDeviceGiftCardCode(e.target.value);
            }}
            placeholder="请输入设备礼品卡code"
            allowClear
            classNames={{
              wrapper: "lg:w-[480px]",
            }}
            value={deviceGiftCardCode}
            prefix={<Search size={16} className="text-foreground" />}
          />
          <Button
            className="rounded-lg text-xs"
            disabled={!deviceGiftCardCode}
            type="submit"
          >
            <Search size={16} />
            检索
          </Button>
        </div>
        {isError ? (
          <span className="text-error text-sm">{errorMessage}</span>
        ) : null}
      </form>
    </NakedCard>
  );
}

export { DeviceGiftCardSearch };
