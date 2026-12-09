import { NextResponse, type NextRequest } from "next/server";

/** Demo mode: public app with mock/seed data and no authentication. */
export function proxy(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
