import { Card, Descriptions, Flex, Image, Spin } from 'antd';
import dayjs from 'dayjs';
import { get } from 'lodash';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { InfoDescriptions } from 'src/components/info-descriptions';
import { familyMemberRelationshipUiList, getTextByValue, toGenderText } from 'src/features/pal-virtual-device';
import { getPhoneNumber } from 'src/features/phone/crud';
import { DeviceSnProvider, toDeviceStatusText } from 'src/features/pms-device';
import { ymdhms } from 'src/lib/lang/time';
import { ExpanVirtualDevice } from 'src/services';

interface OutletContextData {
  virtualDevice: ExpanVirtualDevice;
}

const VirtualDeviceInfoPage: React.FC = () => {
  const { virtualDevice } = useOutletContext<OutletContextData>();
  if (!virtualDevice) return null;
  const getAge = () => {
    let age = 0;
    if (virtualDevice.child?.calcAge) {
      age = virtualDevice.child.calcAge;
    } else if (virtualDevice.child?.birthday) {
      age = dayjs().diff(dayjs(virtualDevice.child?.birthday), 'year', true);
    }
    return age ? Math.ceil(age) : '--';
  };

  const characterGender = virtualDevice.gender || virtualDevice.character?.gender;
  const characterStory = virtualDevice.story || virtualDevice.character?.story;

  return (
    <PageBox>
      <Card title="基本信息">
        <InfoDescriptions>
          <Descriptions.Item label="用户头像">
            <Image className="fit-contain" src={get(virtualDevice, 'user.avatar', '--')} width={96} height={96} />
          </Descriptions.Item>
          <Descriptions.Item label="用户">{get(virtualDevice, 'user.nickname', '--')}</Descriptions.Item>
          <Descriptions.Item label="联系方式">
            <Flex vertical>
              <div>
                {getPhoneNumber({ dialingPrefix: virtualDevice.user?.dialingPrefix, phone: virtualDevice.user?.phone })}
              </div>
              <div>{get(virtualDevice, 'user.email', '--')}</div>
            </Flex>
          </Descriptions.Item>
          <Descriptions.Item label="儿童头像">
            <Image className="fit-contain" src={get(virtualDevice, 'child.avatarUrl', '--')} width={96} height={96} />
          </Descriptions.Item>
          <Descriptions.Item label="儿童姓名">{get(virtualDevice, 'child.name', '--')}</Descriptions.Item>
          <Descriptions.Item label="儿童性别">
            {virtualDevice.child?.gender ? toGenderText(virtualDevice.child.gender) : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="儿童年龄">{getAge()}</Descriptions.Item>
          <Descriptions.Item label="与所有者关系">
            {getTextByValue(get(virtualDevice, 'child.relationship', '--'), familyMemberRelationshipUiList)}
          </Descriptions.Item>
          {/* api缺失 */}
          <Descriptions.Item label="上次使用时间">
            {virtualDevice.lastUsedAt ? ymdhms(virtualDevice.lastUsedAt) : '--'}
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
      <Card title="角色和模型">
        <InfoDescriptions
          labelStyle={{ color: 'rgba(0,0,0,0.45)', marginRight: 4 }}
          contentStyle={{ color: 'rgba(0,0,0,0.88)' }}
        >
          <Descriptions.Item label="角色头像">
            <Image className="fit-contain" src={get(virtualDevice, 'character.avatar', '--')} width={96} height={96} />
          </Descriptions.Item>
          <Descriptions.Item label="角色名称">{get(virtualDevice, 'character.name', '--')}</Descriptions.Item>
          <Descriptions.Item label="角色介绍">{get(virtualDevice, 'character.intro', '--')}</Descriptions.Item>
          <Descriptions.Item label="昵称">
            {virtualDevice.child?.name
              ? virtualDevice.name
                ? `${virtualDevice.child.name}'s ${virtualDevice.name}`
                : `${virtualDevice.child.name}'s BubblePal`
              : virtualDevice.name || 'BubblePal'}
          </Descriptions.Item>
          <Descriptions.Item label="性别">{characterGender ? toGenderText(characterGender) : '--'}</Descriptions.Item>
          <Descriptions.Item label="年龄">{get(virtualDevice, 'character.age', '--')}</Descriptions.Item>
          <Descriptions.Item label="角色故事">{characterStory || '--'}</Descriptions.Item>
          <Descriptions.Item label="预设提示词">
            <Flex vertical>
              {virtualDevice.presetPrompts ? (
                virtualDevice.presetPrompts.map((item, index) => (
                  <div key={index}>{'' + (index + 1) + '. ' + item.prompt}</div>
                ))
              ) : (
                <div>--</div>
              )}
            </Flex>
          </Descriptions.Item>
          <Descriptions.Item label="自定义提示词">
            <Flex vertical>{get(virtualDevice, 'prompt', '--')}</Flex>
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>

      <div style={{ marginTop: 12 }} />
      {virtualDevice.chatTopic && (
        <Card title="聊天主题">
          <InfoDescriptions
            labelStyle={{ color: 'rgba(0,0,0,0.45)', marginRight: 4 }}
            contentStyle={{ color: 'rgba(0,0,0,0.88)' }}
          >
            <Descriptions.Item label="聊天主题头像">
              <Image
                className="fit-contain"
                src={get(virtualDevice, 'chatTopic.avatarUrl', '--')}
                width={96}
                height={96}
              />
            </Descriptions.Item>
            <Descriptions.Item label="聊天主题封面图">
              <Image
                className="fit-contain"
                src={get(virtualDevice, 'chatTopic.coverImageUrl', '--')}
                width={96}
                height={96}
              />
            </Descriptions.Item>
            <Descriptions.Item label="聊天主题">{get(virtualDevice, 'chatTopic.title', '--')}</Descriptions.Item>
            <Descriptions.Item label="副标题">{get(virtualDevice, 'chatTopic.subtitle', '--')}</Descriptions.Item>
            <Descriptions.Item label="聊天主题简介">
              {get(virtualDevice, 'chatTopic.description', '--')}
            </Descriptions.Item>
            <Descriptions.Item label="虚拟设备数量">
              {get(virtualDevice, 'chatTopic.virtualDeviceCount', '--')}
            </Descriptions.Item>
            <Descriptions.Item label="提示词">{get(virtualDevice, 'chatTopic.prompt', '--')}</Descriptions.Item>
            <Descriptions.Item label="预训练大模型">
              {get(virtualDevice, 'chatTopic.tunedLLM.name', '--')}
            </Descriptions.Item>
          </InfoDescriptions>
        </Card>
      )}

      <div style={{ marginTop: 12 }} />
      {/* {virtualDevice.chatSettings && ( */}
      <Card title="聊天设置">
        <InfoDescriptions
          labelStyle={{ color: 'rgba(0,0,0,0.45)', marginRight: 4 }}
          contentStyle={{ color: 'rgba(0,0,0,0.88)' }}
        >
          <Descriptions.Item label="回复使用的语言">
            {get(virtualDevice, 'chatSettings.replyLanguage', '--')}
          </Descriptions.Item>
          <Descriptions.Item label="回复的速度系数">
            {get(virtualDevice, 'chatSettings.replySpeedFactor', '--')}
          </Descriptions.Item>
          <Descriptions.Item label="自动检索互联网">
            {virtualDevice.chatSettings?.automaticSearchInternet === undefined
              ? '--'
              : virtualDevice.chatSettings?.automaticSearchInternet
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="语音可以点播音频">
            {virtualDevice.chatSettings?.voicePlayAudio === undefined
              ? '--'
              : virtualDevice.chatSettings?.voicePlayAudio
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="语音可以点播专辑">
            {virtualDevice.chatSettings?.voicePlayAlbum === undefined
              ? '--'
              : virtualDevice.chatSettings?.voicePlayAlbum
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="语音可以切换角色">
            {virtualDevice.chatSettings?.voiceSwitchCharacter === undefined
              ? '--'
              : virtualDevice.chatSettings?.voiceSwitchCharacter
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="语音可以切换聊天主题">
            {virtualDevice.chatSettings?.voiceSwitchChatTopic === undefined
              ? '--'
              : virtualDevice.chatSettings?.voiceSwitchChatTopic
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="语音控制设备">
            {virtualDevice.chatSettings?.voiceControlDevice === undefined
              ? '--'
              : virtualDevice.chatSettings?.voiceControlDevice
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="自动修改回复参数">
            {virtualDevice.chatSettings?.autoChangeReplyParams === undefined
              ? '--'
              : virtualDevice.chatSettings?.autoChangeReplyParams
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="语音自动更新使用者的信息">
            {virtualDevice.chatSettings?.autoUpdateSpeakerInfo === undefined
              ? '--'
              : virtualDevice.chatSettings?.autoUpdateSpeakerInfo
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="咿呀学语模式">
            {virtualDevice.chatSettings?.babblingMode === undefined
              ? '--'
              : virtualDevice.chatSettings?.babblingMode
                ? '是'
                : '否'}
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>
      {/* )} */}

      <div style={{ marginTop: 12 }} />
      {/* {virtualDevice.privacySettings && ( */}
      <Card title="隐私设置">
        <InfoDescriptions
          labelStyle={{ color: 'rgba(0,0,0,0.45)', marginRight: 4 }}
          contentStyle={{ color: 'rgba(0,0,0,0.88)' }}
        >
          <Descriptions.Item label="不生成周报">
            {virtualDevice.privacySettings?.notGenerateWeeklyReport === undefined
              ? '--'
              : virtualDevice.privacySettings?.notGenerateWeeklyReport
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="不长期保存聊天记录">
            {virtualDevice.privacySettings?.notLongTermSaveChatHistory === undefined
              ? '--'
              : virtualDevice.privacySettings?.notLongTermSaveChatHistory
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="不生成称号">
            {virtualDevice.privacySettings?.notGenerateEpithet === undefined
              ? '--'
              : virtualDevice.privacySettings?.notGenerateEpithet
                ? '是'
                : '否'}
          </Descriptions.Item>
          <Descriptions.Item label="不计算评分">
            {virtualDevice.privacySettings?.notCalculateScores === undefined
              ? '--'
              : virtualDevice.privacySettings?.notCalculateScores
                ? '是'
                : '否'}
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>
      {/* )} */}

      <div style={{ marginTop: 12 }} />
      <Card title="绑定信息">
        <DeviceSnProvider sn={virtualDevice.deviceSn}>
          {({ result, loading, error, fetched }) => {
            const device = !error && result;
            return (
              <Spin spinning={!(!loading || !fetched || !!result || !error)}>
                <InfoDescriptions
                  labelStyle={{ color: 'rgba(0,0,0,0.45)', marginRight: 4 }}
                  contentStyle={{ color: 'rgba(0,0,0,0.88)' }}
                >
                  <Descriptions.Item label="设备sn">{get(device, 'sn', '--')}</Descriptions.Item>
                  <Descriptions.Item label="SKU">{get(device, 'sku', '--')}</Descriptions.Item>
                  <Descriptions.Item label="状态">
                    {device?.status ? toDeviceStatusText(device.status) : '--'}
                  </Descriptions.Item>
                  <Descriptions.Item label="绑定时间">
                    {virtualDevice.bindAt ? ymdhms(virtualDevice.bindAt) : '--'}
                  </Descriptions.Item>
                  <Descriptions.Item label="首次绑定时间">
                    {virtualDevice.firstBindAt ? ymdhms(virtualDevice.firstBindAt) : '--'}
                  </Descriptions.Item>
                  <Descriptions.Item label="解绑时间">
                    {' '}
                    {virtualDevice.unbindAt ? ymdhms(virtualDevice.unbindAt) : '--'}
                  </Descriptions.Item>
                  <Descriptions.Item label="激活时间">
                    {device?.activateAt ? ymdhms(device.activateAt) : '--'}
                  </Descriptions.Item>
                  <Descriptions.Item label="上次连接时间">
                    {device?.lastSeenAt ? ymdhms(device.lastSeenAt) : '--'}
                  </Descriptions.Item>
                  <Descriptions.Item label="上次连接IP">{get(device, 'lastSeenIp', '--')}</Descriptions.Item>
                </InfoDescriptions>
              </Spin>
            );
          }}
        </DeviceSnProvider>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default VirtualDeviceInfoPage;
