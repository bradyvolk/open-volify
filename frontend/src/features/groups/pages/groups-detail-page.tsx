import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/layout/page";
import { paths } from "@/lib/paths";

export function GroupsDetailPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <Page narrow>
      <PageHeader
        title={`Group ${id}`}
        description="Group details are coming in a follow-up release."
      />

      <Button variant="link" asChild className="px-0">
        <Link to={paths.groups.list}>Back to Groups</Link>
      </Button>
    </Page>
  );
}
