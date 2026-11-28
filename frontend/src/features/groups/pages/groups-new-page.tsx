import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/layout/page";
import { paths } from "@/lib/paths";

export function GroupsNewPage() {
  return (
    <Page narrow>
      <PageHeader
        title="Add Group"
        description="Group creation is coming in a follow-up release."
      />

      <Button variant="link" asChild className="px-0">
        <Link to={paths.groups.list}>Back to Groups</Link>
      </Button>
    </Page>
  );
}
