import { IconProps } from ".";

export function ServerIcon(props: IconProps) {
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
        x="3"
        y="4"
        width="18"
        height="6"
        rx="1.5"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <circle cx="7" cy="7" r="0.75" fill="currentColor" />
      <circle cx="9.5" cy="7" r="0.75" fill="currentColor" />
      <rect
        x="3"
        y="14"
        width="18"
        height="6"
        rx="1.5"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <circle cx="7" cy="17" r="0.75" fill="currentColor" />
      <circle cx="9.5" cy="17" r="0.75" fill="currentColor" />
    </svg>
  );
}