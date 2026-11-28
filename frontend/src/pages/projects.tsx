import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Page, PageHeader } from "@/components/layout/page";

export function Projects() {
  return (
    <Page>
      <PageHeader
        title="Projects"
        description="Manage and organize your OpenVolify projects"
        actions={<Button>Create Project</Button>}
      />

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Placeholder Project Card */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2">Sample Project</h3>
          <p className="text-sm text-muted-foreground mb-4">
            This is a placeholder for your future projects
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              View
            </Button>
            <Button variant="outline" size="sm">
              Edit
            </Button>
          </div>
        </Card>

        {/* Empty State Card */}
        <Card className="p-6 border-dashed">
          <div className="flex flex-col items-center justify-center h-full text-center py-4">
            <p className="text-sm text-muted-foreground mb-3">No projects yet</p>
            <Button variant="ghost" size="sm">
              + Add Project
            </Button>
          </div>
        </Card>
      </div>
    </Page>
  );
}
