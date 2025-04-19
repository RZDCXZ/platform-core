import { CreateDeviceMfrDto } from '@haivivi/pms-sdk-ts';

import { pms } from 'src/services';

export const cookDeviceMfrs = async () => {
  const mfrs: CreateDeviceMfrDto[] = [
    {
      mfrName: 'ztron',
    },
    {
      mfrName: 'mfr 1',
    },
    {
      mfrName: 'mfr 2',
    },
    {
      mfrName: 'mfr 3',
    },
  ];

  await Promise.all(
    mfrs.map(async (item) =>
      pms.createDeviceMfr({
        body: item,
      })
    )
  );
};
