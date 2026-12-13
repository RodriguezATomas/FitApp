import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { RoutineForm } from "@/modules/routines";
import { Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().routines.newRoutineTitle };

export default function NewRoutinePage() {
  return (
    <>
      <PageHeader title={getMessages().routines.newRoutineTitle} />
      <Card className="max-w-3xl">
        <RoutineForm />
      </Card>
    </>
  );
}
