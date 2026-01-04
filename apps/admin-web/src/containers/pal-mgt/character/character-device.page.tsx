import { ListVirtualDevicesRequest } from "@haivivi/pal-sdk-ts";
import { useParams } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { useVirtualDevicesList } from "src/features/virtual-device";

import { getDeviceColumns } from "./character-device.column";

const defaultQuery: ListVirtualDevicesRequest = { _limit: 10, _offset: 0 };

function CharacterDevicePage() {
  const { id: characterId } = useParams();

  const [{ result: devices, loading, request, total }, listDevices] = useVirtualDevicesList({
    ...defaultQuery,
    characterId,
  });

  const columns = getDeviceColumns();
  const { _limit: limit = 10, _offset: offset = 0 } = request || {};

  const handleRefresh = () => listDevices(request);

  const handleChange = (values) => {
    if (values) {
      listDevices({
        ...request,
        ...values,
      });
    }
  };

  return (
    <div>
      <AdTable
        columns={columns}
        title="设备使用"
        loading={loading}
        scroll={{ x: "max-content" }}
        dataSource={devices}
        onChange={handleChange}
        pagination={{
          total: total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
        onRefresh={handleRefresh}
      />
    </div>
  );
}

export default CharacterDevicePage;
