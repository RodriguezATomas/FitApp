import { NextResponse } from "next/server";
import { getAuthorizedUser } from "@/modules/auth/server";
import { listActiveReminders } from "@/modules/calendar/server";
import { logServerError } from "@/shared/lib/server";

// Son datos personales: no se guardan en cachés intermedias ni del navegador.
const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const UNAUTHORIZED_STATUS = 401;
const SERVER_ERROR_STATUS = 500;

export async function GET() {
  if (!(await getAuthorizedUser())) {
    return NextResponse.json(
      { reminders: [] },
      { status: UNAUTHORIZED_STATUS, headers: NO_STORE_HEADERS },
    );
  }
  try {
    const reminders = await listActiveReminders(Date.now());
    return NextResponse.json({ reminders }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    logServerError("listActiveReminders", error);
    return NextResponse.json(
      { reminders: [] },
      { status: SERVER_ERROR_STATUS, headers: NO_STORE_HEADERS },
    );
  }
}
