import { Card, Descriptions, Image, message, Spin } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import defaultPicture from "src/assets/no-image.png";
import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { InfoDescriptions } from "src/components/info-descriptions";
import { useCharacterPresetPrompt } from "src/features/character";
import { ymdhms } from "src/lib/lang/time";
import { pal } from "src/services";

const CharacterPresetPromptInfo: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [{ result: prompt, fetched, error }] = useCharacterPresetPrompt(id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="预设提示词" />;
  }

  const handleDelete = (id: string) => {
    pal.deletePresetPrompt({ presetPromptId: id }).then(() => {
      message.success("删除成功");
      navigate("/pal/setting/characters/hints");
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/setting/characters/hints/edit/${id}`,
      label: "编辑",
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  return (
    <PageBox>
      <DetailLayout
        title={{
          content: prompt?.title,
        }}
        time={{
          createAt: prompt?.createAt && ymdhms(prompt.createAt),
          updateAt: prompt?.updateAt && ymdhms(prompt.updateAt),
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={2}>
          <Descriptions.Item label="提示词 ID">{prompt?.id || "--"}</Descriptions.Item>

          <Descriptions.Item label="提示词标题">{prompt?.title || "--"}</Descriptions.Item>

          <Descriptions.Item label="提示词内容" className="multi-line-text">
            {prompt?.prompt || "--"}
          </Descriptions.Item>

          <Descriptions.Item label="图标">
            <Image height={100} src={prompt?.icon || defaultPicture} />
          </Descriptions.Item>

          <Descriptions.Item label="展示顺序">{prompt?.displayOrder || 0}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;

  .id-description-item {
    width: 320px;
  }
`;

export default CharacterPresetPromptInfo;
