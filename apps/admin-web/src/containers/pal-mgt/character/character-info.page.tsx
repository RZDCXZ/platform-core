import { Card, Col, Descriptions, Flex, Image, Row, Space, Tag } from 'antd';
import { useOutletContext } from 'react-router-dom';

import defaultPicture from 'src/assets/no-image.png';
import { InfoDescriptions } from 'src/components/info-descriptions';
import { AssetContent } from 'src/features/asset';
import { toCharacterTypeText } from 'src/features/character';
import { GenderTag } from 'src/features/gender';

import { OutletContextData } from './type';

function CharacterInfoPage() {
  const { character } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Flex justify="space-between" gap={48}>
          <Descriptions
            style={{
              flexGrow: 1,
            }}
            column={3}
            items={[
              {
                key: 'id',
                label: '角色 ID',
                children: character.id || '--',
                span: 3,
              },
              {
                key: '0',
                label: '角色头像',
                children: character.avatar ? <Image src={character.avatar} alt="角色头像" width={100} /> : <div />,
              },
              {
                key: '1',
                label: '角色类型',
                children: toCharacterTypeText(character.type),
              },
              {
                key: '2',
                label: '角色性别',
                children: character.gender ? <GenderTag gender={character.gender} /> : '--',
              },
              {
                key: '3',
                label: '自定义性别',
                children: character.genderString || '--',
                span: 1,
              },
              {
                key: '4',
                label: '角色年龄',
                children: character.age || '--',
                span: 1,
              },
              {
                key: '5',
                label: '自定义年龄',
                children: character.ageString || '--',
                span: 1,
              },
              {
                key: '6',
                label: '搜索关键字',
                children: character.keywords || '--',
                span: 1,
              },
              {
                key: '7',
                label: '角色标签',
                children: (
                  <Space>
                    {character.tags.map((tag, index: number) => (
                      <Tag key={index} color={tag.color}>
                        {tag.name}
                      </Tag>
                    ))}
                  </Space>
                ),
                className: 'multi-line-text',
                span: 2,
              },
              {
                key: '8',
                label: '角色介绍',
                children: character.intro || '--',
                className: 'multi-line-text',
              },
              {
                key: '9',
                label: '角色故事',
                children: character.story || '--',
                className: 'multi-line-text',
                span: 2,
              },
              {
                key: '10',
                label: '布局',
                children: character.layout || '--',
                className: 'multi-line-text',
                span: 3,
              },
            ]}
          />
        </Flex>
      </Card>
      <Card title="角色资料" style={{ marginTop: 24 }}>
        <InfoDescriptions
          column={3}
          items={[
            {
              key: 'tunnedLLM.name',
              label: '预训练大模型',
              children: character.tunedLLM?.name || '--',
            },
            {
              key: 'voice.name',
              label: '声音资源',
              children: character.voice?.name || '--',
              span: 2,
            },
            {
              key: 'prompts',
              label: '角色提示词',
              children: character.prompt || '--',
              className: 'multi-line-text',
              span: 3,
            },
            {
              key: 'parameter',
              label: '扩展参数',
              children: character.parameter || '--',
              className: 'multi-line-text',
              span: 3,
            },
            {
              key: 'displayOrder',
              label: '展示顺序',
              children: character.displayOrder || 0,
            },
          ]}
        />
      </Card>
      <Card title="角色作者" style={{ marginTop: 24 }}>
        <Row justify="space-between">
          <Col span={8}>
            <Image height={100} src={character.designer?.avatar || defaultPicture} />
            <div style={{ marginTop: '10px' }}>设计者：{character.designer?.name || '--'}</div>
          </Col>
          <Col span={8}>
            <Image height={100} src={character.voice?.avatar || defaultPicture} />
            <div style={{ marginTop: '10px' }}>声音作者：{character.voice?.voicer || '--'}</div>
          </Col>
          <Col span={8}>
            <Image height={100} src={character.animator?.avatar || defaultPicture} />
            <div style={{ marginTop: '10px' }}>动画作者：{character.animator?.name || '--'}</div>
          </Col>
        </Row>
      </Card>
      <Card title="多媒体资源" style={{ marginTop: 24 }}>
        <Descriptions column={1}>
          <Descriptions.Item label="头像">
            {character.mediaAssets && character.mediaAssets.avatar ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = character.mediaAssets.avatar[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="广告头像">
            {character.mediaAssets && character.mediaAssets.advertiseAvatar ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = character.mediaAssets.advertiseAvatar[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="肖像图">
            {character.mediaAssets && character.mediaAssets.portrait ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = character.mediaAssets.portrait[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="背景">
            {character.mediaAssets && character.mediaAssets.background ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = character.mediaAssets.background[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </>
  );
}

export default CharacterInfoPage;
