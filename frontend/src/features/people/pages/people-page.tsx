import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/layout/page";
import { paths } from "@/lib/paths";
import { PeopleFilters } from "../components/people-filters";
import { PeopleTable } from "../components/people-table";
import { fetchContacts, peopleKeys } from "../api";
import type { ContactFilters } from "../api";

export function PeoplePage() {
  const [filters, setFilters] = useState<ContactFilters>({});

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: peopleKeys.list(filters),
    queryFn: () => fetchContacts(filters),
  });

  return (
    <Page>
      <PageHeader
        title="People"
        description="Manage your contact directory"
        actions={
          <Button asChild>
            <Link to={paths.people.new}>Add Person</Link>
          </Button>
        }
      />

      <div className="mb-4">
        <PeopleFilters filters={filters} onChange={setFilters} />
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>
      ) : (
        <PeopleTable contacts={contacts} />
      )}
    </Page>
  );
}
