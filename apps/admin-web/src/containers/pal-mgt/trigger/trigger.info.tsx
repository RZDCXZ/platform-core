import { TriggerType } from '@haivivi/pal-sdk-ts';
import { Card, Descriptions, Flex } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { toTriggerText } from 'src/features/trigger';

import { OutletContextData } from './type';

function TriggerInfoPage() {
  const { trigger } = useOutletContext<OutletContextData>();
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
                key: 'key',
                label: '唯一 KEY ',
                children: trigger.key || '--',
                span: 3,
              },
              {
                key: '1',
                label: '类型',
                children: toTriggerText(trigger.type),
                span: 3,
              },
              {
                key: '2',
                label: '目标角色',
                children: (
                  <Link
                    to={
                      trigger.type === TriggerType.CHAT_TOPIC
                        ? `/pal/setting/characters/chat-topics/${trigger.target}/info`
                        : `/pal/setting/characters/characters/${trigger.target}/info`
                    }
                  >
                    {trigger.target}
                  </Link>
                ),
                span: 3,
              },
            ]}
          />
        </Flex>
      </Card>
    </>
  );
}

export default TriggerInfoPage;
