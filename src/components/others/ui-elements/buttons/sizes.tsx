import { Button } from "@/components/ui/button";

export default function ButtonSizes() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-4">
        <Button size="xs">Button Text</Button>
        <Button size="sm">Button Text</Button>
        <Button size="default">Button Text</Button>
        <Button size="lg">Button Text</Button>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="brandOutline" size="xs">
          Brand secondary
        </Button>
        <Button variant="brandOutline" size="sm">
          Brand secondary
        </Button>
        <Button variant="brandOutline" size="default">
          Brand secondary
        </Button>
        <Button variant="brandOutline" size="lg">
          Brand secondary
        </Button>
      </div>
    </div>
  );
}