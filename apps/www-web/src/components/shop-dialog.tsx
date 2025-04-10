"use client";

import { ShopDialog } from "@repo/ui/shop-dialog";

import { useShopDialog } from "src/contexts";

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
      onClose={() => setIsShow(false)}
      qrImgList={qrImgList}
    />
  );
}
