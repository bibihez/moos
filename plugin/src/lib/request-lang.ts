import { headers } from "next/headers";
import { pickLang, type Lang } from "./i18n";

export async function requestLang(): Promise<Lang> {
  return pickLang((await headers()).get("accept-language"));
}
