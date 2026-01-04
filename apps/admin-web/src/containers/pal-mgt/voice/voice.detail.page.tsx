import { PlayCircleOutlined } from "@ant-design/icons";
import { Card, Descriptions, Flex, Image, message, Spin } from "antd";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import defaultPicture from "src/assets/no-image.png";
import IconImage from "src/assets/voice-icon.svg";
import { AudioPlayerModal } from "src/components/audio-player-modal";
import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { InfoDescriptions } from "src/components/info-descriptions";
import { useVoice } from "src/features/voice";
import { safeJSONParse } from "src/lib/lang/string";
import { ymdhms } from "src/lib/lang/time";
import { pal } from "src/services";

const VoiceDetailPage: React.FC = () => {
  const params = useParams();
  const navigate = useNavigate();
  const [audioPlayerVisible, setAudioPlayerVisible] = useState<boolean>(false);
  const [{ fetched, result: voice, error }] = useVoice(params.id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="声音资源" />;
  }

  const handleDelete = (id: string) => {
    pal.deleteVoice({ voiceId: id }).then(() => {
      message.success("删除成功");
      navigate("/pal/setting/characters/voices");
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/setting/characters/voices/edit/${params.id}`,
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
        icon={<img src={IconImage} alt="voice" />}
        title={{
          content: voice?.name,
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="声音资源 ID">{voice?.id}</Descriptions.Item>
          <Descriptions.Item label="声音名称">{voice?.name}</Descriptions.Item>
          <Descriptions.Item label="声音作者">{voice?.voicer}</Descriptions.Item>
          <Descriptions.Item label="声音模型">{voice?.ttsModel?.name}</Descriptions.Item>
          <Descriptions.Item label="作者头像">
            <Image width={100} preview={false} src={voice?.avatar || defaultPicture} />
          </Descriptions.Item>
          <Descriptions.Item label="配置参数">
            {voice?.parameter && (
              <pre style={{ whiteSpace: "pre-wrap" }}>
                {JSON.stringify(safeJSONParse(voice?.parameter) || voice?.parameter, null, 2)}
              </pre>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="演示文本">{voice?.showcase}</Descriptions.Item>
          <Descriptions.Item label="演示URL">
            {voice?.showcaseAudio ? (
              <Flex gap={10} justify="left" align="center">
                <div>{voice?.showcaseAudio}</div>
                <AudioPlayerContainer onClick={() => setAudioPlayerVisible(true)}>
                  <PlayCircleOutlined />
                  <div>播放</div>
                </AudioPlayerContainer>
              </Flex>
            ) : (
              "--"
            )}
          </Descriptions.Item>
          <Descriptions.Item label="展示顺序">{voice?.displayOrder || 0}</Descriptions.Item>
          <Descriptions.Item label="更新时间">{ymdhms(voice?.updateAt)}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
      {audioPlayerVisible && (
        <AudioPlayerModal url={voice?.showcaseAudio} onClose={() => setAudioPlayerVisible(false)} />
      )}
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

const AudioPlayerContainer = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  border: 1px solid rgb(240, 240, 240);
  padding: 2px 10px;
  border-radius: 30px;
  color: rgb(0, 186, 251);
  font-weight: normal;
  gap: 8px;
  &:hover {
    cursor: pointer;
    border-color: #00bafb;
  }
`;

export default VoiceDetailPage;
