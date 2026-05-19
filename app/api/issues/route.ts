import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { issues } from "@/db/schema";
import { eq } from "drizzle-orm";

export const GET = async (request: NextRequest) => {
    try {
        const issue = await db.select().from(issues);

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

export const POST = async (request: NextRequest) => {
    try {
        const newIssue = await db.insert(issues).values(await request.json()).returning();
        return NextResponse.json({ data: newIssue })
    } catch (error) {
        console.log(error);
        return NextResponse.json({
            error: "Failed to create issue",
        }, { status: 500 })
    }
}