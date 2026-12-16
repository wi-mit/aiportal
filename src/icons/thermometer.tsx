import { IconProps } from ".";

export function ThermometerIcon(props: IconProps) {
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
        d="M14 4.5a2 2 0 00-2-2h-0a2 2 0 00-2 2v9.9a4.5 4.5 0 104 0V4.5z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path
        d="M12 16.25a1.25 1.25 0 100-2.5 1.25 1.25 0 000 2.5z"
        fill="currentColor"
      />
      <path
        d="M12 8v5.5"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <path
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        d="M15.5 7h1M15.5 10h1"
      />
    </svg>
  );
}
