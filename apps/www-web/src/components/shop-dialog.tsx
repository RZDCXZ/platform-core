"use client";

import { useShopDialog } from "src/contexts";

import { ShopDialog } from "./shop-dialog/shop-dialog";

export function ShopShopDialog({
  qrImgList,
  labelImgList,
  linkList,
}: {
  qrImgList: string[];
  labelImgList: string[];
  linkList: string[];
}) {
  const { isShow, setIsShow } = useShopDialog();
  return (
    <ShopDialog
      desktopClassName="block customMobile:hidden"
      displayMode="both"
      isShow={Boolean(isShow)}
      labelImgList={labelImgList}
      linkList={linkList}
      mobileClassName="hidden customMobile:block"
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call -- 历史遗留问题
      onClose={() => setIsShow(false)}
      qrImgList={qrImgList}
    />
  );
}
