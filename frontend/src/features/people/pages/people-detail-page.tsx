import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/layout/page";
import { ErrorAlert } from "@/components/error-alert";
import { paths } from "@/lib/paths";
import { ContactGroups } from "@/features/groups/components/contact-groups";
import { ContactForm } from "../components/contact-form";
import { fetchContact, updateContact, deleteContact, peopleKeys } from "../api";
import { useCanPermission } from "@/lib/use-can-permission";
import type { UpdateContactInput } from "../api";

export function PeopleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const canUpdate = useCanPermission({ contact: ["update"] });
  const canDelete = useCanPermission({ contact: ["delete"] });

  const { data: contact, isLoading } = useQuery({
    queryKey: peopleKeys.detail(id!),
    queryFn: () => fetchContact(id!),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateContactInput) => updateContact(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: peopleKeys.detail(id!) });
      setIsEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteContact(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: peopleKeys.all });
      navigate(paths.people.list);
    },
  });

  if (isLoading) {
    return (
      <Page narrow>
        <p className="text-center py-12 text-muted-foreground text-sm">Loading...</p>
      </Page>
    );
  }

  if (!contact) {
    return (
      <Page narrow>
        <p className="text-center py-12 text-muted-foreground text-sm">Contact not found.</p>
      </Page>
    );
  }

  return (
    <Page narrow>
      <PageHeader
        title={`${contact.firstName} ${contact.lastName}`}
        description={<span className="capitalize">{contact.role}</span>}
        actions={
          !isEditing && (
            <>
              {canUpdate && (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
              )}
              {canDelete && (
                <Button
                  variant="destructive"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </Button>
              )}
            </>
          )
        }
      />

      <ErrorAlert error={deleteMutation.error} className="pb-6" />

      {isEditing ? (
        <ContactForm
          defaultValues={contact}
          onSubmit={(data) => updateMutation.mutate(data)}
          onCancel={() => {
            updateMutation.reset();
            setIsEditing(false);
          }}
          isSubmitting={updateMutation.isPending}
          error={updateMutation.error}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <Field label="Email" value={contact.email} />
            <Field label="Phone" value={contact.phone} />
            <Field label="Pronouns" value={contact.pronouns} />
          </div>

          {(contact.addressLine1 || contact.city) && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                Address
              </p>
              <div className="space-y-1 text-sm">
                {contact.addressLine1 && <p>{contact.addressLine1}</p>}
                {contact.addressLine2 && <p>{contact.addressLine2}</p>}
                {(contact.city || contact.state || contact.postalCode) && (
                  <p>
                    {[contact.city, contact.state, contact.postalCode].filter(Boolean).join(", ")}
                  </p>
                )}
                {contact.country && <p>{contact.country}</p>}
              </div>
            </div>
          )}

          <ContactGroups contactId={contact.id} />
        </div>
      )}
    </Page>
  );
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
        {label}
      </p>
      <p className="text-sm">{value || "—"}</p>
    </div>
  );
}
