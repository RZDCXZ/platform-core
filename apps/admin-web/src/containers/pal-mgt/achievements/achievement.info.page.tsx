import { Card, Descriptions, Image, message, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import defaultPicture from 'src/assets/no-image.png';
import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { InfoDescriptions } from 'src/components/info-descriptions';
import { useAchievement } from 'src/features/achievements';
import { ymdhms } from 'src/lib/lang/time';
import { pal } from 'src/services';

const AchievementInfoPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [{ result: achievement, fetched, error }] = useAchievement(id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="成就" />;
  }

  const handleDelete = (id: string) => {
    pal.deleteAchievement({ achievementId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/setting/achievements');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/setting/achievements/edit/${id}`,
      label: '编辑',
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  return (
    <PageBox>
      <DetailLayout
        title={{
          content: achievement?.name,
        }}
        time={{
          createAt: achievement?.createAt && ymdhms(achievement.createAt),
          updateAt: achievement?.updateAt && ymdhms(achievement.updateAt),
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="成就 ID">{achievement?.id || '--'}</Descriptions.Item>

          <Descriptions.Item label="成就">{achievement?.name || '--'}</Descriptions.Item>

          <Descriptions.Item label="成就分类">{achievement?.achievementType.name || '--'}</Descriptions.Item>

          <Descriptions.Item label="匹配提示词" className="multi-line-text">
            {achievement?.matchingPrompt || '--'}
          </Descriptions.Item>

          <Descriptions.Item label="简要介绍">{achievement?.summary || '--'}</Descriptions.Item>

          <Descriptions.Item label="详细介绍" className="multi-line-text">
            {achievement?.detail || '--'}
          </Descriptions.Item>

          <Descriptions.Item label="徽章图片-完成">
            <Image height={100} src={achievement?.badge || defaultPicture} />
          </Descriptions.Item>

          <Descriptions.Item label="徽章图片-未完成">
            <Image height={100} src={achievement?.badgeInactive || defaultPicture} />
          </Descriptions.Item>

          <Descriptions.Item label="展示顺序">{achievement?.displayOrder || 0}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default AchievementInfoPage;
