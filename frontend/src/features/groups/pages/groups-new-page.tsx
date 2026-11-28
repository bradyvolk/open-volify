import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Page, PageHeader } from "@/components/layout/page";
import { paths } from "@/lib/paths";
import { GroupForm } from "../components/group-form";
import { createGroup, groupKeys } from "../api";

export function GroupsNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createGroup,
    onSuccess: (group) => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
      navigate(paths.groups.detail(group.id));
    },
  });

  return (
    <Page narrow>
      <PageHeader title="Add Group" description="Create a department, chapter, or team" />

      {mutation.isError && (
        <div className="mb-6 p-4 rounded-md bg-destructive/10 text-destructive text-sm">
          {mutation.error.message}
        </div>
      )}

      <GroupForm
        onSubmit={(data) => mutation.mutate(data)}
        onCancel={() => navigate(paths.groups.list)}
        isSubmitting={mutation.isPending}
      />
    </Page>
  );
}
