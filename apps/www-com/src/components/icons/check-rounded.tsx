import type { SVGProps } from "react";
function SvgCheckRounded(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      fill="none"
      {...props}
    >
      <circle cx={12} cy={12} r={12} fill="currentColor" />
      <path
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth={2}
        d="m6 12 4 4 8-8"
      />
    </svg>
  );
}
export default SvgCheckRounded;
