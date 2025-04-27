import { Card, Descriptions, Spin } from 'antd';
import { useParams } from 'react-router-dom';

import { InfoDescriptions } from 'src/components/info-descriptions';
import { useGearState } from 'src/features/aiot-gear';

const GearStatePage = () => {
  const { key: projectKey, gearId } = useParams();
  const [{ result: state, loading }] = useGearState({ projectKey, gearId });

  if (loading) return <Spin />;

  return (
    <Card title="实时状态">
      <InfoDescriptions>
        <Descriptions.Item label="JSON内容">
          {state ? <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(state, null, 2)}</pre> : '--'}
        </Descriptions.Item>
      </InfoDescriptions>
    </Card>
  );
};

export default GearStatePage;
