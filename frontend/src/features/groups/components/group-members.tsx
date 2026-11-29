import { useState } from "react";
import { Link } from "react-router";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorAlert } from "@/components/error-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { paths } from "@/lib/paths";
import { useCanPermission } from "@/lib/use-can-permission";
import { fetchContacts, peopleKeys } from "@/features/people/api";
import { addGroupMember, fetchGroupMembers, groupKeys, removeGroupMember } from "../api";

interface GroupMembersProps {
  groupId: string;
}

export function GroupMembers({ groupId }: GroupMembersProps) {
  const queryClient = useQueryClient();
  const canManage = useCanPermission({ group: ["update"] });
  const [search, setSearch] = useState("");
  const searchTerm = search.trim();

  const { data: members = [], isLoading } = useQuery({
    queryKey: groupKeys.members(groupId),
    queryFn: () => fetchGroupMembers(groupId),
  });

  const { data: matches = [], isPending: isSearching } = useQuery({
    queryKey: peopleKeys.list({ search: searchTerm }),
    queryFn: () => fetchContacts({ search: searchTerm }),
    enabled: canManage && searchTerm !== "",
    placeholderData: keepPreviousData,
  });

  const memberIds = new Set(members.map((member) => member.id));
  const candidates = matches.filter((contact) => !memberIds.has(contact.id)).slice(0, 10);

  const addMutation = useMutation({
    mutationFn: (contactId: string) => addGroupMember(groupId, contactId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
      setSearch("");
    },
  });

  const removeMutation = useMutation({
    mutationFn: (contactId: string) => removeGroupMember(groupId, contactId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.all }),
  });

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">Members</h2>

      {canManage && (
        <div>
          <Input
            placeholder="Search people to add..."
            aria-label="Search people to add"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {searchTerm !== "" && (
            <ul className="mt-2 rounded-md border bg-card divide-y text-sm">
              {isSearching ? (
                <li className="px-4 py-3 text-muted-foreground">Searching...</li>
              ) : candidates.length === 0 ? (
                <li className="px-4 py-3 text-muted-foreground">No matching people.</li>
              ) : (
                candidates.map((contact) => (
                  <li key={contact.id} className="flex items-center justify-between px-4 py-2">
                    <span>
                      {contact.firstName} {contact.lastName}
                      {contact.email && (
                        <span className="ml-2 text-muted-foreground">{contact.email}</span>
                      )}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addMutation.mutate(contact.id)}
                      disabled={addMutation.isPending}
                    >
                      Add
                    </Button>
                  </li>
                ))
              )}
            </ul>
          )}
          <ErrorAlert error={addMutation.error} className="pt-2" />
        </div>
      )}

      <div>
        {isLoading ? (
          <p className="text-center py-6 text-muted-foreground text-sm">Loading...</p>
        ) : members.length === 0 ? (
          <p className="text-center py-6 text-muted-foreground text-sm">No members yet.</p>
        ) : (
          <ul className="rounded-md border bg-card divide-y text-sm">
            {members.map((member) => (
              <li key={member.id} className="flex items-center justify-between px-4 py-2">
                <span>
                  <Link to={paths.people.detail(member.id)} className="font-medium hover:underline">
                    {member.firstName} {member.lastName}
                  </Link>
                  <span className="ml-2 text-muted-foreground capitalize">{member.role}</span>
                </span>
                {canManage && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeMutation.mutate(member.id)}
                    disabled={removeMutation.isPending}
                  >
                    Remove
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        <ErrorAlert error={removeMutation.error} className="pt-4" />
      </div>
    </section>
  );
}
