import { useNavigate } from "react-router";
import { paths } from "@/lib/paths";
import type { Group } from "../api";

interface GroupsTableProps {
  groups: Group[];
}

export function GroupsTable({ groups }: GroupsTableProps) {
  const navigate = useNavigate();

  if (groups.length === 0) {
    return <div className="text-center py-12 text-muted-foreground text-sm">No groups found.</div>;
  }

  return (
    <div className="rounded-md border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left font-medium">Name</th>
            <th className="px-4 py-3 text-left font-medium">Description</th>
            <th className="px-4 py-3 text-left font-medium">Members</th>
            <th className="px-4 py-3 text-left font-medium">Date Added</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <tr
              key={group.id}
              className="border-b last:border-0 hover:bg-muted/30 cursor-pointer transition-colors"
              onClick={() => navigate(paths.groups.detail(group.id))}
            >
              <td className="px-4 py-3 font-medium">{group.name}</td>
              <td className="px-4 py-3 text-muted-foreground">{group.description ?? "—"}</td>
              <td className="px-4 py-3">{group.memberCount}</td>
              <td className="px-4 py-3 text-muted-foreground">
                {new Date(group.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
