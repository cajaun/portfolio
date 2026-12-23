import { headers } from "next/headers";

export const LAMINAR_HOST = "laminar.cajaun.com";

export async function getLaminarBase() {
  const headerList = await headers();
  const host =
    headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "";

  return host.split(":")[0].toLowerCase() === LAMINAR_HOST ? "" : "/laminar";
}
