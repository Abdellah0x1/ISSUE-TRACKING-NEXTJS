import { headers } from "next/headers"
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"



export async function middleware(request: NextRequest) {
    console.log(request)
    const authHeader = (await headers()).get('Authorization')
    if (!authHeader) {
        return NextResponse.json({
            success: false,
            message: 'Auth header missing'
        }, { status: 401 })
    }
    return NextResponse.next()
}


export const config = {
    matcher: '/api/:path*'
}
