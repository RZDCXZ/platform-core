import type { InputHTMLAttributes, ReactElement } from "react";

export type RatingItemProps = InputHTMLAttributes<HTMLInputElement>;

function RatingItem({ ...props }: RatingItemProps): ReactElement {
  return <input {...props} type="checkbox" />;
}

export default RatingItem;
