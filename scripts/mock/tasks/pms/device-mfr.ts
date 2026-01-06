import { createDeviceMfr, CreateDeviceMfrDto } from "@haivivi/pms-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookDeviceMfrs = async () => {
  const mfrs: CreateDeviceMfrDto[] = [
    {
      mfrName: "ztron",
    },
    {
      mfrName: "mfr 1",
    },
    {
      mfrName: "mfr 2",
    },
    {
      mfrName: "mfr 3",
    },
  ];

  await Promise.all(
    mfrs.map(async (item) =>
      limit(() =>
        safeCreate(() =>
          createDeviceMfr({
            body: item,
          }),
        ),
      ),
    ),
  );
};
