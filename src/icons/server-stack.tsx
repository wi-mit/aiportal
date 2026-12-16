import { IconProps } from ".";

export function ServerStackIcon(props: IconProps) {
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
        x="4"
        y="4"
        width="16"
        height="7"
        rx="1.5"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <circle cx="7.5" cy="7.5" r="0.75" fill="currentColor" />
      <circle cx="10" cy="7.5" r="0.75" fill="currentColor" />
      <rect
        x="4"
        y="13"
        width="16"
        height="7"
        rx="1.5"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <circle cx="7.5" cy="16.5" r="0.75" fill="currentColor" />
      <circle cx="10" cy="16.5" r="0.75" fill="currentColor" />
    </svg>
  );
}
