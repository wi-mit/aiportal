import { IconProps } from ".";

export function CloudIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      {...props}
    >
      <path
        d="M7.5 18h9.25a3.25 3.25 0 00.45-6.48 4.75 4.75 0 00-9.1-1.05A3.35 3.35 0 007.5 18z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
