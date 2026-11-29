import { useState } from "react";
import { Link } from "react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Page, PageHeader } from "@/components/layout/page";
import { paths } from "@/lib/paths";
import { useCanPermission } from "@/lib/use-can-permission";
import { GroupsTable } from "../components/groups-table";
import { fetchGroups, groupKeys } from "../api";

export function GroupsPage() {
  const [search, setSearch] = useState("");
  const canCreate = useCanPermission({ group: ["create"] });
  const filters = { search: search || undefined };

  const { data: groups = [], isLoading } = useQuery({
    queryKey: groupKeys.list(filters),
    queryFn: () => fetchGroups(filters),
    placeholderData: keepPreviousData,
  });

  return (
    <Page>
      <PageHeader
        title="Groups"
        description="Organize your contacts into departments, chapters, or teams"
        actions={
          canCreate && (
            <Button asChild>
              <Link to={paths.groups.new}>Add Group</Link>
            </Button>
          )
        }
      />

      <div className="mb-4">
        <Input
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>
      ) : (
        <GroupsTable groups={groups} />
      )}
    </Page>
  );
}
