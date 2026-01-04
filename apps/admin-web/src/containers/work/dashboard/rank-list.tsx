import { Avatar, List } from "antd";
import styled from "styled-components";

import { fakeAreaListData } from "./fakedata";

const formatter = new Intl.NumberFormat("en-US");

interface CustomAvatarProps {
  index: number;
}

const RankList = () => {
  return (
    <ListContainer>
      <span className="span">地区对话量排名</span>
      <List
        style={{ marginTop: "10px" }}
        itemLayout="horizontal"
        dataSource={fakeAreaListData}
        bordered={false}
        renderItem={(item, index) => (
          <List.Item>
            <StyledAvatar index={index}>{index + 1}</StyledAvatar>
            <div className="rank-content">
              <div>{item.area}</div>
              <div>{formatter.format(item.value)}</div>
            </div>
          </List.Item>
        )}
      />
    </ListContainer>
  );
};

const ListContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  .ant-list-item {
    border-bottom: none;
    height: 40px;
  }
  .span {
    font-size: 14px;
  }
  .rank-content {
    width: 90%;
    display: flex;
    justify-content: space-between;
    padding-right: 20px;
  }
`;

const StyledAvatar = styled(Avatar)<CustomAvatarProps>`
  width: 20px;
  height: 20px;
  line-height: 16px;
  text-align: center;
  font-size: 12px;
  margin-right: 10px;
  background-color: ${({ index }) => (index < 3 ? "#333" : "#eee")};
  color: ${({ index }) => (index < 3 ? "#eee" : "#333")};
`;

export default RankList;
