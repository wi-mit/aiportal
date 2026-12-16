import { IconProps } from ".";

export function FileCogIcon(props: IconProps) {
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
        d="M7 4h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path
        d="M14 4v5h5"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <circle cx="12" cy="15.5" r="2.25" stroke="currentColor" strokeWidth={1.5} />
      <path
        d="M12 13.25v-.5M12 18.25v.5M14.59 14.09l.35-.35M9.06 18.62l.35-.35M15.75 15.5h.5M8.75 15.5h-.5M14.59 16.91l.35.35M9.06 12.38l.35.35"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
      />
    </svg>
  );
}