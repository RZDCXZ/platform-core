import { faker } from '@faker-js/faker';
import { CreateDeviceSeriesDto } from '@haivivi/pms-sdk-ts';

import { PAL_BU } from 'src/config';
import { pms } from 'src/services';

export const cookDeviceSeries = async () => {
  const series: CreateDeviceSeriesDto[] = [
    {
      seriesName: 'Pal Series',
      bu: PAL_BU,
    },
    {
      seriesName: 'Series tylor',
      bu: 'tylor',
    },
    {
      seriesName: 'Series amber',
      bu: 'amber',
    },
    {
      seriesName: 'Series amber',
      bu: 'amber',
    },
    {
      seriesName: 'Series ashods',
      bu: 'ashods',
    },
    {
      seriesName: 'Series why',
      bu: 'why',
    },
    {
      seriesName: 'Series zhaohong',
      bu: 'zhaohong',
    },
    {
      seriesName: 'Series kikyoo33',
      bu: 'kikyoo33',
    },
    {
      seriesName: 'Series johnyin415',
      bu: 'johnyin415',
    },
    {
      seriesName: 'Series helloworldhc',
      bu: 'helloworldhc',
    },
    {
      seriesName: 'Series zixu',
      bu: 'zixu',
    },
    {
      seriesName: 'Series 1',
      bu: faker.string.nanoid(10),
    },
    {
      seriesName: 'Series 2',
      bu: faker.string.nanoid(10),
    },
    {
      seriesName: 'Series 3',
      bu: faker.string.nanoid(10),
    },
  ];

  await Promise.all(
    series.map(async (item) =>
      pms.createDeviceSeries({
        body: item,
      })
    )
  );
};
