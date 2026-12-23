import { NextResponse, type NextRequest } from "next/server";

const LAMINAR_HOST = "laminar.cajaun.com";

const LAMINAR_SECTIONS: Record<string, string> = {
  "/api": "api-reference",
  "/variants": "variants",
  "/styling": "styling",
  "/motion": "motion",
  "/guides": "variants",
};

export function middleware(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const host = forwardedHost ?? request.headers.get("host") ?? "";
  const hostname = host.split(":")[0].toLowerCase();

  if (hostname !== LAMINAR_HOST) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  if (pathname === "/" || pathname === "/examples") {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/laminar" : "/laminar/examples";
    return NextResponse.rewrite(url);
  }

  const section = LAMINAR_SECTIONS[pathname];

  if (section) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.hash = section;
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/api", "/variants", "/styling", "/motion", "/guides", "/examples"],
};
