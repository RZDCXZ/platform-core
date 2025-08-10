"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import { NakedCard } from "@/components/card-container";
import { ControlledInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";

function AccountNoSearch() {
  const [accountNo, setAccountNo] = useState<string>("");
  const { handleHistoricalSearchAccount } = useSnLookup();
  const [isError, setIsError] = useState(false);

  return (
    <NakedCard className="py-10! flex items-center justify-start gap-8">
      <Image src="/sn-frame.svg" alt="frame" width={260} height={193} />
      <form
        className="flex h-8 flex-col items-center justify-start gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await handleHistoricalSearchAccount(accountNo);
          } catch {
            setIsError(true);
          }
        }}
      >
        <div className="flex items-center justify-center gap-3">
          <ControlledInput
            onChange={(e) => {
              setIsError(false);
              setAccountNo(e.target.value);
            }}
            placeholder="请输入用户账号（手机号）"
            value={accountNo}
            allowClear
            classNames={{
              wrapper: "lg:w-[480px]",
            }}
            prefix={<Search size={16} className="text-foreground" />}
          />
          <Button
            className="rounded-lg text-xs"
            disabled={!accountNo}
            type="submit"
          >
            <Search size={16} />
            检索
          </Button>
        </div>
        {isError ? (
          <span className="text-error text-sm">请输入正确的手机号</span>
        ) : null}
      </form>
    </NakedCard>
  );
}

export { AccountNoSearch };
