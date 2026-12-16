import { IconProps } from ".";

export function WrenchIcon(props: IconProps) {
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
        d="M14.7 6.3a4.5 4.5 0 0 0-6.36 6.36l-5.55 5.55a1.5 1.5 0 0 0 2.12 2.12l5.55-5.55a4.5 4.5 0 0 0 6.36-6.36l-2.49 2.49-2.12-2.12L14.7 6.3Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}