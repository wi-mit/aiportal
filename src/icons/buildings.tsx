import { IconProps } from ".";

export function BuildingsIcon(props: IconProps) {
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
        d="M4 20.25h16M6.25 20.25V9.5L10.75 7.25v13M10.75 20.25V6.5L17.75 4.25v16"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.2 11.25h.01M8.2 14.25h.01M8.2 17.25h.01M13.4 9.5h.01M13.4 12.5h.01M13.4 15.5h.01M13.4 18.5h.01"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </svg>
  );
}
