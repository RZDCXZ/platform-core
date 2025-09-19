import { CheckIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/core/macro";

export function DeleteComplete() {
  return (
    <div>
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="flex items-end justify-center pb-[25px]">
          <div className="flex size-[100px] place-items-center justify-center rounded-full border-8 border-[#94CBFF]">
            <div className="flex size-[70px] place-items-center justify-center rounded-full bg-[#94CBFF]">
              <CheckIcon className="size-[32px] text-white" />
            </div>
          </div>
        </div>
        <div className="flex w-full items-start justify-center text-[#D0D0D1]">
          <div className="w-[160px] text-center">{t`Account deleted`}</div>
        </div>
      </div>
    </div>
  );
}
