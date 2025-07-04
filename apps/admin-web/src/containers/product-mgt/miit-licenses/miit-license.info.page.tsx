import { MIITLicense } from '@haivivi/pms-sdk-ts';
import { Card, Descriptions } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

type OutletContextData = {
  miitLicense: MIITLicense;
};

function MIITLicenseInfoPage() {
  const { miitLicense } = useOutletContext<OutletContextData>();

  return (
    <Card title="基本信息">
      <Descriptions column={1}>
        <Descriptions.Item label="IMEI">{miitLicense?.imei || '--'}</Descriptions.Item>
        <Descriptions.Item label="入网许可号">{miitLicense?.licenseNumber || '--'}</Descriptions.Item>
        <Descriptions.Item label="型号">{miitLicense?.model || '--'}</Descriptions.Item>
        <Descriptions.Item label="创建人">
          {miitLicense?.createBy ? (
            <Link to={`/organization/user/${miitLicense.createBy}/info`}>{miitLicense.createBy}</Link>
          ) : (
            '--'
          )}
        </Descriptions.Item>
        {miitLicense?.updateBy && (
          <Descriptions.Item label="更新人">
            <Link to={`/organization/user/${miitLicense.updateBy}/info`}>{miitLicense.updateBy}</Link>
          </Descriptions.Item>
        )}
      </Descriptions>
    </Card>
  );
}

export default MIITLicenseInfoPage;
