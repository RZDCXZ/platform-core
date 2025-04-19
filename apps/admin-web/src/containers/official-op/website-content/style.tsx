import { styled } from 'styled-components';

export const PageContainer = styled.div`
  display: flex;
`;

export const ContentContainer = styled.div`
  display: flex;
  flex-direction: column;

  .content-top {
    margin-bottom: 24px;
    display: flex;
    justify-content: space-between;

    .content-top-title {
      font-size: 16px;
      font-weight: 500;
    }

    .content-top-lang {
      color: rgba(0, 0, 0, 0.25);

      .ant-select-selection-item {
        color: rgba(0, 0, 0, 0.25) !important;
      }
    }
  }

  .content-text-container {
    display: flex;

    .content-text {
      color: rgba(0, 0, 0, 0.45);
    }

    .content-detail {
      margin-top: 24px;
      display: flex;

      .content-image {
        margin: 0 3px;
        background: #d8d8d8;
        color: rgba(0, 0, 0, 0.45);
        border-radius: 6px;
        border: 1px solid #979797;

        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
      }
    }
  }
`;
