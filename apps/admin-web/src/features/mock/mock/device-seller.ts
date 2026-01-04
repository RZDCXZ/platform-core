import { CreateDeviceSellerDto } from "@haivivi/pms-sdk-ts";

import { pms } from "src/services";

export const cookDeviceSellers = async () => {
  const sellers: CreateDeviceSellerDto[] = [
    {
      sellerName: "China",
    },
    {
      sellerName: "seller 1",
    },
    {
      sellerName: "seller 2",
    },
    {
      sellerName: "seller 3",
    },
  ];

  await Promise.all(
    sellers.map(async (item) =>
      pms.createDeviceSeller({
        body: item,
      })
    )
  );
};
