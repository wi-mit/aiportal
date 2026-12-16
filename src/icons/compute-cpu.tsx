import { IconProps } from ".";

export function ComputeCpuIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      {...props}
    >
      <rect
        x="7"
        y="7"
        width="10"
        height="10"
        rx="1"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <rect
        x="9.5"
        y="9.5"
        width="5"
        height="5"
        rx="0.5"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <circle cx="12" cy="12" r="0.75" fill="currentColor" />
      <path
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        d="M9 7V5.5M12 7V5.5M15 7V5.5M9 17v1.5M12 17v1.5M15 17v1.5M7 9H5.5M7 12H5.5M7 15H5.5M17 9h1.5M17 12h1.5M17 15h1.5"
      />
    </svg>
  );
}
