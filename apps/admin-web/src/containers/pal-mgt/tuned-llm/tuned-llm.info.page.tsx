import { Card, Descriptions, message, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import IconImage from 'src/assets/model-icon.svg';
import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { InfoDescriptions } from 'src/components/info-descriptions';
import { useTunedLLM } from 'src/features/tuned-llm';
import { ymdhms } from 'src/lib/lang/time';
import { pal } from 'src/services';

function FormatJson(str: string) {
  if (!str) {
    return '--';
  } else {
    try {
      const json = JSON.parse(str);
      return (
        <div
          style={{
            whiteSpace: 'pre-wrap',
          }}
        >
          {JSON.stringify(json, null, 2)}
        </div>
      );
    } catch (error) {
      return str;
    }
  }
}

const TunedLLmInfoPage = () => {
  const params = useParams();
  const navigate = useNavigate();

  const [{ result: tunedLLM, fetched, error }] = useTunedLLM(params.id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="模型" />;
  }

  const handleDelete = (id: string) => {
    pal.deleteTunedLLM({ tunedLLMId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/setting/model/tuned-llm');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/setting/model/tuned-llm/edit/${params.id}`,
      label: '编辑',
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(params.id)} />,
    },
  ];

  return (
    <PageBox>
      <DetailLayout
        style={{ padding: '0 24px 24px 0' }}
        icon={<img src={IconImage} alt="tunedllm" />}
        title={{
          content: tunedLLM?.name,
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="预训练大模型 ID">{tunedLLM?.id}</Descriptions.Item>
          <Descriptions.Item label="模型名称">{tunedLLM?.name}</Descriptions.Item>
          <Descriptions.Item label="模型 key">{tunedLLM?.key}</Descriptions.Item>
          <Descriptions.Item label="大模型"> {tunedLLM?.llm}</Descriptions.Item>
          <Descriptions.Item label="驱动程序"> {FormatJson(tunedLLM?.driver)}</Descriptions.Item>
          <Descriptions.Item label="配置参数"> {FormatJson(tunedLLM?.parameter)}</Descriptions.Item>
          <Descriptions.Item label="更新时间"> {ymdhms(tunedLLM?.updateAt)}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default TunedLLmInfoPage;
