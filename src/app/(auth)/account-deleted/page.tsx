import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { ButtonLink } from "@/shared/ui";
import { AuthPageHeading } from "../auth-page-heading";

export const metadata: Metadata = { title: getMessages().accountDeletion.deletedTitle };

export default function AccountDeletedPage() {
  const { accountDeletion } = getMessages();
  return (
    <>
      <AuthPageHeading
        title={accountDeletion.deletedTitle}
        description={accountDeletion.deletedDescription}
      />
      <ButtonLink href="/">{accountDeletion.deletedHome}</ButtonLink>
    </>
  );
}
