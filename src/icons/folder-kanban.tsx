import { IconProps } from ".";

/** Folder with kanban columns (My Projects nav). */
export function FolderKanbanIcon(props: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M8 7V5.2C8 4 8.5 3 10 3h9.75C21 3 22 4 22 5.2V14.8c0 1.2-.5 2.2-2.25 2.2H9c-1.5 0-2-1-2-2.2V15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 9H4.75C3 9 2.5 10 2.5 11.2v7.3c0 1.2.5 2.2 2.25 2.2H15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 8h4.5c.85 0 1.5.65 1.5 1.5v2c0 .85-.65 1.5-1.5 1.5H7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 7v7M11.5 10.5H16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}