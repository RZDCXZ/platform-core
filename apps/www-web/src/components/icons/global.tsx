import type { SVGProps } from "react";
function SvgGlobal(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      fill="none"
      {...props}
    >
      <circle
        cx={12}
        cy={12}
        r={9}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
      <ellipse
        cx={12}
        cy={12}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        rx={3}
        ry={9}
      />
      <ellipse
        cx={12}
        cy={12}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        rx={3}
        ry={9}
        transform="rotate(-90 12 12)"
      />
    </svg>
  );
}
export default SvgGlobal;
