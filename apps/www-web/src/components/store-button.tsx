import { t } from "@lingui/macro";
import Image from "next/image";
import { useShopDialog } from "src/contexts";

export default function StoreButton({
  showText = true,
  inMenu = false,
}: {
  lang: string;
  showText?: boolean;
  inMenu?: boolean;
}) {
  const { setIsShow: setShowDialog } = useShopDialog();
  return (
    <button
      className={`${showText ? "w-36" : "w-8"} h-8 rounded-full ${!inMenu && "bg-[#F5DC5B] hover:bg-[#FFEA7D]"} flex items-center justify-center text-sm font-bold leading-5 text-[#2D2B31]`}
      onClick={() => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call -- 历史遗留问题
        setShowDialog(true);
      }}
    >
      <Image
        alt="store"
        height={inMenu ? 32 : 24}
        src={inMenu ? "/assets/store-in-menu.svg" : "/assets/store.svg"}
        width={inMenu ? 32 : 24}
      />
      {showText ? t`在线商店` : null}
    </button>
  );
}
