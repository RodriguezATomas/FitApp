import { getCurrentUser } from "@/modules/auth/server";
import { LandingPage } from "@/modules/landing";

export default async function Home() {
  const user = await getCurrentUser();
  return <LandingPage isSignedIn={user !== null} />;
}
