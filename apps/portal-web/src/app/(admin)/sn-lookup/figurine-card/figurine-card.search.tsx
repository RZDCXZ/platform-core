"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import { NakedCard } from "@/components/card-container";
import { ControlledInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";

function FigurineCardSearch() {
  const [figurineCardCode, setFigurineCardCode] = useState<string>("");
  const { handleHistoricalSearchFigurineCard } = useSnLookup();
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
            await handleHistoricalSearchFigurineCard(figurineCardCode);
          } catch (error) {
            setIsError(true);
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "小塑像兑换卡code格式错误",
            );
          }
        }}
      >
        <div className="flex items-center justify-center gap-3">
          <ControlledInput
            onChange={(e) => {
              setIsError(false);
              setErrorMessage("");
              setFigurineCardCode(e.target.value);
            }}
            placeholder="请输入小塑像兑换卡code"
            allowClear
            classNames={{
              wrapper: "lg:w-[480px]",
            }}
            value={figurineCardCode}
            prefix={<Search size={16} className="text-foreground" />}
          />
          <Button
            className="rounded-lg text-xs"
            disabled={!figurineCardCode}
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

export { FigurineCardSearch };
