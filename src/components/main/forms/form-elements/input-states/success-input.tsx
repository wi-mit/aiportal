import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function SuccessInput() {
  return (
    <Field>
      <FieldLabel>Email</FieldLabel>
      <Input
        type="email"
        defaultValue="demoemail@gmail.com"
        data-success="true"
      />
      <p className="text-xs text-brand-cyan-600 dark:text-brand-cyan-400">
        This is an success message.
      </p>
    </Field>
  );
}
