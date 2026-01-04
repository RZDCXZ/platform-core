import { Descriptions, DescriptionsProps } from "antd";
import styled from "styled-components";

const StyledDescriptions = styled(Descriptions)`
  .ant-descriptions-item-label {
    color: rgba(0, 0, 0, 0.45);
    font-size: 14px;
    font-family: PingFangSC-Regular;
    font-weight: normal;
    line-height: 22px;
  }
  .ant-descriptions-item-content {
    color: rgba(0, 0, 0, 0.88);
    font-size: 14px;
    line-height: 22px;
    font-family: PingFangSC-Regular;
  }
`;

export function InfoDescriptions(props: DescriptionsProps) {
  return <StyledDescriptions {...props} className="info-descriptions" />;
}
