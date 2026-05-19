'use server'

import { db } from '@/db'
import { issues } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getCurrentUser } from '@/lib/dal'
import { z } from 'zod'
import { mockDelay } from '@/lib/utils'
import { revalidateTag } from 'next/cache'

// Define Zod schema for issue validation
const IssueSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be less than 100 characters'),

  description: z.string().optional().nullable(),

  status: z.enum(['backlog', 'todo', 'in_progress', 'done'], {
    errorMap: () => ({ message: 'Please select a valid status' }),
  }),

  priority: z.enum(['low', 'medium', 'high'], {
    errorMap: () => ({ message: 'Please select a valid priority' }),
  }),
  userId: z.string().min(1, 'User ID is required'),
})

export type IssueData = z.infer<typeof IssueSchema>

export type ActionResponse = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
  error?: string
}


export async function createIssue(data: IssueData): Promise<ActionResponse> {
  try {
    // Security check - ensure user is authenticated
    const user = await getCurrentUser()
    if (!user) {
      return {
        success: false,
        message: 'Unauthorized access',
        error: 'Unauthorized',
      }
    }

    // Validate with Zod
    const validationResult = IssueSchema.safeParse(data)
    if (!validationResult.success) {

      return {
        success: false,
        message: 'Validation failed',
        errors: validationResult.error.flatten().fieldErrors,
      }
    }

    // Create issue with validated data
    const validatedData = validationResult.data
    await db.insert(issues).values({
      title: validatedData.title,
      description: validatedData.description || null,
      status: validatedData.status,
      priority: validatedData.priority,
      userId: validatedData.userId,
    })
    revalidateTag('issues');

    return { success: true, message: 'Issue created successfully' }
  } catch (error) {
    console.error('Error creating issue:', error)
    return {
      success: false,
      message: 'An error occurred while creating the issue',
      error: 'Failed to create issue',
    }
  }

}

export async function updateIssue(number: number, data: Partial<IssueData>): Promise<ActionResponse> {
  try {

    const user = await getCurrentUser();
    if (!user) {
      return {
        success: false,
        message: 'Unauthorized access',
        error: 'Unauthorized',
      }
    }
    const updateIssueSchema = IssueSchema.partial();
    const validatedData = updateIssueSchema.safeParse(data);
    if (!validatedData.success) {
      return {
        success: false,
        message: 'Validation failed',
        errors: validatedData.error.flatten().fieldErrors,
      }
    }

    //update issue
    await db.update(issues).set(validatedData.data).where(eq(issues.id, number));
    return { success: true, message: 'Issue updated successfully' }

  } catch (error) {
    console.log(error);
    return {
      success: false,
      message: 'Failed to update issue',
      error: 'Failed to update issue',
    }
  }
}



export async function deleteIssue(number: number): Promise<ActionResponse> {
  try {
    //check that the user is authenticated
    const user = await getCurrentUser();
    if (!user) {
      return {
        success: false,
        message: 'Unauthorized access',
        error: 'Unauthorized',
      }
    }

    //Validate issue 
    const issue = await db.select().from(issues).where(eq(issues.number, number));
    if (!issue) {
      return {
        success: false,
        message: 'Issue not found',
        error: 'Issue not found',
      }
    }

    //delete issue
    await db.delete(issues).where(eq(issues.number, number));
    return { success: true, message: 'Issue deleted successfully' }

  } catch (error) {
    console.log(error);
    return {
      success: false,
      message: 'Failed to delete issue',
      error: 'Failed to delete issue',
    }
  }
}