import {
  createDeviceSeller,
  CreateDeviceSellerDto,
} from "@haivivi/pms-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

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
      limit(() =>
        safeCreate(() =>
          createDeviceSeller({
            body: item,
          }),
        ),
      ),
    ),
  );
};
