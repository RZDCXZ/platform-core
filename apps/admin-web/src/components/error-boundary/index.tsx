import { Empty } from "antd";
import React from "react";

export interface ErrorBoundaryProps {
  error: any;
  resourceName: string;
}

const ErrorBoundary: React.FC<ErrorBoundaryProps> = (props) => {
  const { resourceName } = props;
  return <Empty description={`${resourceName}不存在`} />;
};

export default ErrorBoundary;
