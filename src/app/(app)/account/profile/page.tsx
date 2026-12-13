import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import { requireUser } from "@/modules/auth/server";
import { ACCOUNT_PROFILE_PATH, ProfileForm } from "@/modules/profile";
import { buildTimeZoneOptions, getProfile } from "@/modules/profile/server";
import { Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().account.profileTitle };

export default async function AccountProfilePage() {
  const { account } = getMessages();
  await requireUser(ACCOUNT_PROFILE_PATH);
  const profile = await getProfile();
  if (!profile) notFound();
  return (
    <>
      <PageHeader title={account.profileTitle} description={account.profileDescription} />
      <Card className="max-w-2xl">
        <ProfileForm profile={profile} timeZoneOptions={buildTimeZoneOptions(profile.timeZone)} />
      </Card>
    </>
  );
}
