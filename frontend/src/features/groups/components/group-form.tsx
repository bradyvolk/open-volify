import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ErrorAlert } from "@/components/error-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field";
import { CreateGroupSchema } from "@shared/schemas/group";
import type { z } from "zod";
import type { Group, CreateGroupInput } from "../api";

type GroupFormValues = z.input<typeof CreateGroupSchema>;

interface GroupFormProps {
  defaultValues?: Partial<Group>;
  onSubmit: (data: CreateGroupInput) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
  error?: Error | null;
}

export function GroupForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
  error,
}: GroupFormProps) {
  const form = useForm<GroupFormValues, unknown, CreateGroupInput>({
    resolver: zodResolver(CreateGroupSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      description: defaultValues?.description ?? "",
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input id="name" {...form.register("name")} />
        <div className="min-h-5">
          <FieldError errors={[form.formState.errors.name]} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" rows={3} {...form.register("description")} />
        <div className="min-h-5">
          <FieldError errors={[form.formState.errors.description]} />
        </div>
      </div>

      <div>
        <ErrorAlert error={error} className="pb-4" />
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save"}
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
