import { IconProps } from ".";

const DOTS: ReadonlyArray<readonly [number, number]> = [
  [4.25, 4.25],
  [10, 4.25],
  [15.75, 4.25],
  [4.25, 10],
  [10, 10],
  [15.75, 10],
  [4.25, 15.75],
  [10, 15.75],
  [15.75, 15.75],
];

export function ServicesMenuIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="none"
      {...props}
    >
      {DOTS.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.75} fill="currentColor" />
      ))}
    </svg>
  );
}