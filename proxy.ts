import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  if (request.headers.get("accept")?.includes("text/markdown")) {
    return NextResponse.rewrite(new URL("/index.md", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
