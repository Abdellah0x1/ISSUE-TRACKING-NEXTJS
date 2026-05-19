import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { issues } from "@/db/schema";
import { eq } from "drizzle-orm";

export const GET = async (request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;

    try {
        const issue = await db.select().from(issues).where(eq(issues.id, Number(id)))

        if (!issue) {
            return new NextResponse()
        }

        return NextResponse.json({ data: issue })


    } catch (error) {
        console.log(error);
        return NextResponse.json({
            error: "Failed to fetch issue",
        }, { status: 500 })
    }
}

