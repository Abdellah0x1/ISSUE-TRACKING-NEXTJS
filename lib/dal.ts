import { db } from '@/db'
import { getSession } from './auth'
import { eq } from 'drizzle-orm'
import { cache } from 'react'
import { issues, users } from '@/db/schema'
import { mockDelay } from './utils'
import { unstable_cacheTag as cachTag } from 'next/cache'

// DATA ACCESS LAYER 
export const getUserByEmail = async (email: string) => {
    try {
        const user = await db.query.users.findFirst({
            where: eq(users.email, email)
        })
        return user

    } catch (error) {
        console.log(error)
        return null
    }
}

export const getCurrentUser = async () => {
    const session = await getSession();
    if (!session) {
        return null
    }

    try {
        const results = await db.select().from(users).where(eq(users.id, session.userId));

        return results[0] || null;
    } catch (error) {
        console.log(error);
        return null
    }
}




export async function getIssues() {
    'use cache'
    cachTag('issues', 'revalidate')
    await mockDelay(700)
    try {
        const issue = await db.select().from(issues);
        return issue;
    } catch (error) {
        console.log(error)
        return null
    }
}



export async function getIssue(id: number) {
    try {

        const issue = await db.query.issues.findFirst({
            where: eq(issues.id, id),
            with: {
                user: true
            }
        })
        return issue
    } catch (error) {
        console.log(error)
        return null
    }
}