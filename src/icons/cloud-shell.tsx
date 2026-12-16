import { IconProps } from ".";

export function CloudShellIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      <rect
        x={3.25}
        y={3.75}
        width={13.5}
        height={9.5}
        rx={1.25}
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <path
        d="M7.5 16.75h5M10 13.25v3.5"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </svg>
  );
}
