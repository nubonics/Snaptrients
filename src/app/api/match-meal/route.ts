import { NextRequest, NextResponse } from "next/server";
import { scoreMealMatch } from "@/lib/matcher";

export async function POST(request: NextRequest) {
  const body = await request.json();

  try {
    const result = scoreMealMatch(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown matcher error.",
      },
      { status: 400 },
    );
  }
}
