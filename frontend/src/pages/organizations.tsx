import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Page, PageHeader } from "@/components/layout/page";

export function Organizations() {
  return (
    <Page>
      <PageHeader
        title="Organizations"
        description="Collaborate with teams and manage organization settings"
        actions={<Button>Create Organization</Button>}
      />

      {/* Organizations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Placeholder Organization Card */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2">Sample Organization</h3>
          <p className="text-sm text-muted-foreground mb-4">5 members · 3 projects</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              View
            </Button>
            <Button variant="outline" size="sm">
              Settings
            </Button>
          </div>
        </Card>

        {/* Empty State Card */}
        <Card className="p-6 border-dashed">
          <div className="flex flex-col items-center justify-center h-full text-center py-4">
            <p className="text-sm text-muted-foreground mb-3">No organizations yet</p>
            <Button variant="ghost" size="sm">
              + Add Organization
            </Button>
          </div>
        </Card>
      </div>
    </Page>
  );
}
