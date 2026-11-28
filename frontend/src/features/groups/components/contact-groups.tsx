import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { paths } from "@/lib/paths";
import { fetchContactGroups, groupKeys } from "../api";

interface ContactGroupsProps {
  contactId: string;
}

export function ContactGroups({ contactId }: ContactGroupsProps) {
  const { data: groups = [], isLoading } = useQuery({
    queryKey: groupKeys.forContact(contactId),
    queryFn: () => fetchContactGroups(contactId),
  });

  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
        Groups
      </p>
      {isLoading ? null : groups.length === 0 ? (
        <p className="text-sm">—</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {groups.map((group) => (
            <li key={group.id}>
              <Link
                to={paths.groups.detail(group.id)}
                className="inline-block rounded-md border bg-card px-2.5 py-1 text-sm hover:bg-muted"
              >
                {group.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
