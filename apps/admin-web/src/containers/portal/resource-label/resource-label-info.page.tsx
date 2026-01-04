import { Card, ColorPicker, Descriptions, Flex } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

function ResourceLabelInfoPage() {
  const { resourceLabel } = useOutletContext<OutletContextData>();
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
                key: "partner",
                label: "合作伙伴",
                children: resourceLabel?.partner?.name || "--",
                span: 3,
              },
              {
                key: "key",
                label: "标签 KEY",
                children: resourceLabel?.key || "--",
                span: 3,
              },
              {
                key: "id",
                label: "标签 ID",
                children: resourceLabel.id || "--",
                span: 3,
              },
              {
                key: "1",
                label: "标签描述",
                children: resourceLabel.description || "--",
                span: 3,
              },
              {
                key: "color",
                label: "颜色",
                children: <ColorPicker defaultValue={resourceLabel.color} showText disabled />,
                span: 3,
              },
            ]}
          />
        </Flex>
      </Card>
    </>
  );
}

export default ResourceLabelInfoPage;
