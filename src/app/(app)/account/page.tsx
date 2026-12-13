import { redirect } from "next/navigation";
import { ACCOUNT_PROFILE_PATH } from "@/modules/profile";

export default function AccountPage() {
  redirect(ACCOUNT_PROFILE_PATH);
}
