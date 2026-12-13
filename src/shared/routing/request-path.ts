import "server-only";
import { headers } from "next/headers";
import { REQUEST_PATH_HEADER_NAME } from "./constants";

export async function getRequestPath(fallback = "/"): Promise<string> {
  return (await headers()).get(REQUEST_PATH_HEADER_NAME) ?? fallback;
}
