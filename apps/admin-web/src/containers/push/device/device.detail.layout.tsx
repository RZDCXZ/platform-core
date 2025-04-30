import { Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout from 'src/components/detail-layout';
import { getDevice, PushDevice } from 'src/features/push/device';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type PushDeviceDetailLayoutProps = {
  entities: Entry[];
};

const DeviceDetailLayout: React.FC<PushDeviceDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const [loading, setLoading] = useState<boolean>(true);

  const [data, setData] = useState<PushDevice>();
  const getDevicesDetail = async () => {
    const res = await getDevice(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getDevicesDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          content: '用户设备 ' + data.id.toString(),
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
        }}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ device: data }} />
    </>
  );
};
export default DeviceDetailLayout;
