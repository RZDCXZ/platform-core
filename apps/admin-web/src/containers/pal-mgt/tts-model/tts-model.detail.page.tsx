import { Card, Descriptions, message, Spin } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import IconImage from "src/assets/model-icon.svg";
import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { InfoDescriptions } from "src/components/info-descriptions";
import { useTTSModel } from "src/features/tts-model";
import { safeJSONParse } from "src/lib/lang/string";
import { ymdhms } from "src/lib/lang/time";
import { pal } from "src/services";

const TtsModelDetailPage: React.FC = () => {
  const params = useParams();
  const navigate = useNavigate();

  const [{ fetched, result: ttsModel, error }] = useTTSModel(params.id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="声音模型" />;
  }

  const handleDelete = (id: string) => {
    pal.deleteTtsModel({ ttsModelId: id }).then(() => {
      message.success("删除成功");
      navigate("/pal/setting/model/tts");
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/setting/model/tts/edit/${params.id}`,
      label: "编辑",
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(params.id)} />,
    },
  ];

  return (
    <PageBox>
      <DetailLayout
        style={{ padding: "0 24px 24px 0" }}
        icon={<img src={IconImage} alt="tunedllm" />}
        title={{
          content: ttsModel?.name,
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="声音模型 ID">{ttsModel?.id}</Descriptions.Item>
          <Descriptions.Item label="模型名称">{ttsModel?.name}</Descriptions.Item>
          <Descriptions.Item label="模型供应商">{ttsModel?.vendor || "--"}</Descriptions.Item>
          <Descriptions.Item label="驱动程序">
            {ttsModel?.driver && (
              <pre style={{ whiteSpace: "pre-wrap" }}>
                {JSON.stringify(safeJSONParse(ttsModel?.driver) || ttsModel?.driver, null, 2)}
              </pre>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="配置参数">
            {ttsModel?.parameter && (
              <pre style={{ whiteSpace: "pre-wrap" }}>
                {JSON.stringify(safeJSONParse(ttsModel?.parameter) || ttsModel?.parameter, null, 2)}
              </pre>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="更新时间">{ymdhms(ttsModel?.updateAt)}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default TtsModelDetailPage;
