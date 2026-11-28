import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Page, PageHeader } from "@/components/layout/page";
import { paths } from "@/lib/paths";
import { ContactForm } from "../components/contact-form";
import { createContact, peopleKeys } from "../api";
import type { CreateContactInput } from "../api";

export function PeopleNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createContact,
    onSuccess: (contact) => {
      queryClient.invalidateQueries({ queryKey: peopleKeys.all });
      navigate(paths.people.detail(contact.id));
    },
  });

  return (
    <Page narrow>
      <PageHeader title="Add Person" description="Add a new contact to your directory" />

      {mutation.isError && (
        <div className="mb-6 p-4 rounded-md bg-destructive/10 text-destructive text-sm">
          Failed to create contact. Please try again.
        </div>
      )}

      <ContactForm
        onSubmit={(data: CreateContactInput) => mutation.mutate(data)}
        onCancel={() => navigate(paths.people.list)}
        isSubmitting={mutation.isPending}
      />
    </Page>
  );
}
