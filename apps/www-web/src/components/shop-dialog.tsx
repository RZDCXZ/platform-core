"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useShopDialog } from "src/contexts";
import { getShop } from "src/features/shop";

import { useLang } from "src/lib/i18n";
import { ShopDialog } from "./shop-dialog/shop-dialog";

export function ShopShopDialog({
  qrImgList: defaultQrList,
  labelImgList,
  linkList: defaultLinkList,
}: {
  qrImgList: string[];
  labelImgList: string[];
  linkList: string[];
}) {
  const lang = useLang();
  const searchParams = useSearchParams();
  const isPreview = searchParams.get("preview") !== null;
  const { isShow, setIsShow } = useShopDialog();

  const [qrImgList, setQrImgList] = useState(defaultQrList);
  const [linkList, setLinkList] = useState(defaultLinkList);

  useEffect(() => {
    if (isPreview) {
      getShop(lang, "DRAFT").then((shopData) => {
        const newQrList = [
          shopData?.tmallQr,
          shopData?.tikTokQr,
          shopData?.officialQr,
        ].filter((item): item is string => Boolean(item));

        const newLinkList = [
          shopData?.tmallUrl,
          shopData?.tikTokCommand,
          shopData?.officialUrl,
        ].filter((item): item is string => Boolean(item));

        setQrImgList(newQrList);
        setLinkList(newLinkList);
      });
    }
  }, [isPreview, lang]);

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
