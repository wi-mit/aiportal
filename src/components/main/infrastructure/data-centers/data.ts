export type DataCenterRow = {
  id: string;
  name: string;
  location: string;
  rows: number;
};

export const dataCenterRows: DataCenterRow[] = [
  {
    id: "default-dc",
    name: "default-dc",
    location: "default-loc",
    rows: 1,
  },
];
