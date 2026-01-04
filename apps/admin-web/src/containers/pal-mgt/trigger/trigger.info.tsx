import { TriggerType } from "@haivivi/pal-sdk-ts";
import { Card, Descriptions, Flex } from "antd";
import { Link, useOutletContext } from "react-router-dom";

import { AssetDisplay, MediaAssetsDisplay } from "src/components/uploader";
import { toTriggerText, toTriggerWebsiteTypeText } from "src/features/trigger";
import { parseFileTypeFromUrl } from "src/lib/file/file-thumb";

import { OutletContextData } from "./type";

function TriggerInfoPage() {
  const { trigger } = useOutletContext<OutletContextData>();
  const audiotype = parseFileTypeFromUrl(trigger.websiteSettings?.h201?.audioUrl ?? "");

  return (
    <>
      <Card title="基本信息">
        <Flex justify="space-between" gap={48}>
          <Descriptions column={1}>
            <Descriptions.Item label="唯一 KEY">{trigger.key ?? "--"}</Descriptions.Item>
            <Descriptions.Item label="类型">{toTriggerText(trigger.type)}</Descriptions.Item>
            <Descriptions.Item label="目标角色">
              <Link
                to={
                  trigger.type === TriggerType.CHAT_TOPIC
                    ? `/pal/setting/characters/chat-topics/${trigger.target}/info`
                    : `/pal/setting/characters/characters/${trigger.target}/info`
                }
              >
                {trigger.target}
              </Link>
            </Descriptions.Item>
            <Descriptions.Item label="触发器名称">{trigger.name ?? "--"}</Descriptions.Item>
            <Descriptions.Item label="触发器描述">{trigger.description ?? "--"}</Descriptions.Item>
            {}
            <Descriptions.Item label="打开网页类型">
              {toTriggerWebsiteTypeText(trigger.websiteSettings?.type)}
            </Descriptions.Item>
            {trigger.websiteSettings?.type === "H201" && (
              <>
                <Descriptions.Item label="头像">
                  <MediaAssetsDisplay assets={trigger.websiteSettings?.h201?.character} />
                </Descriptions.Item>
                <Descriptions.Item label="签名">
                  <MediaAssetsDisplay assets={trigger.websiteSettings?.h201?.signature} />
                </Descriptions.Item>
                <Descriptions.Item label="展示音频">
                  {trigger.websiteSettings?.h201?.audioUrl ? (
                    <AssetDisplay
                      file={{
                        type: audiotype,
                        url: trigger.websiteSettings?.h201?.audioUrl,
                      }}
                      preview={true}
                    />
                  ) : (
                    <div>无</div>
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="购买链接">{trigger.websiteSettings?.h201?.buyLink ?? "--"}</Descriptions.Item>
              </>
            )}
            {trigger.websiteSettings?.type === "REDIRECT" && (
              <Descriptions.Item label="跳转链接">{trigger.websiteSettings?.redirectTo ?? "--"}</Descriptions.Item>
            )}
          </Descriptions>
        </Flex>
      </Card>
    </>
  );
}

export default TriggerInfoPage;
