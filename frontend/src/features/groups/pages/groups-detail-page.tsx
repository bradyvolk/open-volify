import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/layout/page";
import { paths } from "@/lib/paths";
import { useCanPermission } from "@/lib/use-can-permission";
import { GroupForm } from "../components/group-form";
import { GroupMembers } from "../components/group-members";
import { fetchGroup, updateGroup, deleteGroup, groupKeys } from "../api";
import type { UpdateGroupInput } from "../api";

export function GroupsDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const canUpdate = useCanPermission({ group: ["update"] });
  const canDelete = useCanPermission({ group: ["delete"] });

  const { data: group, isLoading } = useQuery({
    queryKey: groupKeys.detail(id!),
    queryFn: () => fetchGroup(id!),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateGroupInput) => updateGroup(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
      setIsEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteGroup(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
      navigate(paths.groups.list);
    },
  });

  if (isLoading) {
    return (
      <Page narrow>
        <p className="text-center py-12 text-muted-foreground text-sm">Loading...</p>
      </Page>
    );
  }

  if (!group) {
    return (
      <Page narrow>
        <p className="text-center py-12 text-muted-foreground text-sm">Group not found.</p>
      </Page>
    );
  }

  return (
    <Page narrow>
      <PageHeader
        title={group.name}
        description={group.description}
        actions={
          !isEditing && (
            <>
              {canUpdate && (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
              )}
              {canDelete && (
                <Button
                  variant="destructive"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </Button>
              )}
            </>
          )
        }
      />

      {(updateMutation.isError || deleteMutation.isError) && (
        <div className="mb-6 p-4 rounded-md bg-destructive/10 text-destructive text-sm">
          {(updateMutation.error ?? deleteMutation.error)?.message}
        </div>
      )}

      {isEditing ? (
        <GroupForm
          defaultValues={group}
          onSubmit={(data) => updateMutation.mutate(data)}
          onCancel={() => setIsEditing(false)}
          isSubmitting={updateMutation.isPending}
        />
      ) : (
        <GroupMembers groupId={group.id} />
      )}
    </Page>
  );
}
