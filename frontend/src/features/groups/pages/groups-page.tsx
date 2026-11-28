import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/layout/page";
import { paths } from "@/lib/paths";

export function GroupsPage() {
  return (
    <Page>
      <PageHeader
        title="Groups"
        description="Organize your contacts into departments, chapters, or teams"
        actions={
          <Button asChild>
            <Link to={paths.groups.new}>Add Group</Link>
          </Button>
        }
      />

      <div className="text-center py-12 text-muted-foreground text-sm">No groups yet.</div>
    </Page>
  );
}
