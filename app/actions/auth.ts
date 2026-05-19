'use server'

import { z } from 'zod'
import {
  verifyPassword,
  createSession,
  createUser,
  deleteSession,
} from '@/lib/auth'
import { getUserByEmail } from '@/lib/dal'
import { mockDelay } from '@/lib/utils'
import { redirect } from 'next/navigation'

// Define Zod schema for signin validation
const SignInSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
})

// Define Zod schema for signup validation
const SignUpSchema = z
  .object({
    email: z.string().min(1, 'Email is required').email('Invalid email format'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

export type SignInData = z.infer<typeof SignInSchema>
export type SignUpData = z.infer<typeof SignUpSchema>

export type ActionResponse = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
  error?: string
}



export const signin = async (formData: FormData): Promise<ActionResponse> => {
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const validationResult = SignInSchema.safeParse(data)

  if (!validationResult.success) {
    return {
      success: false,
      message: 'Invalid data',
      errors: validationResult.error?.flatten().fieldErrors,
    }
  }

  const { email, password } = validationResult.data

  try {
    await mockDelay(500)

    const user = await getUserByEmail(email)
    if (!user) {
      return {
        success: false,
        message: 'User not found',
        error: 'User not found',
      }
    }

    const isPasswordValid = await verifyPassword(user.passwordHash, password)
    if (!isPasswordValid) {
      return {
        success: false,
        message: 'Invalid credentials',
        error: 'Invalid credentials',
      }
    }

    await createSession(user.id)

    return {
      success: true,
      message: 'Signed in successfully',
    }
  } catch (error) {
    console.error('Error in signin:', error)
    return {
      success: false,
      message: 'An error occurred',
      error: 'An error occurred',
    }
  }
}


export const signUp = async (formData: FormData): Promise<ActionResponse> => {
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string
  }
  const validation = SignUpSchema.safeParse(data)

  if (!validation.success) {
    return {
      success: false,
      message: 'Invalid data',
      errors: validation.error?.flatten().fieldErrors,
    }
  }

  const existingUser = await getUserByEmail(data.email)
  if (existingUser) {
    return {
      success: false,
      message: 'User already exists',
      error: 'User already exists',
    }
  }

  try {

    const user = await createUser(data.email, data.password)
    if (!user) {
      return {
        success: false,
        message: 'Failed to create user',
        error: 'Failed to create user',
      }
    }

    const session = await createSession(user.id)
    if (!session) {
      return {
        success: false,
        message: 'Failed to create session',
        error: 'Failed to create session',
      }
    }

    return {
      success: true,
      message: 'Signed up successfully',
    }
  } catch (error) {
    console.error('Error in signup:', error)
    return {
      success: false,
      message: 'An error occurred',
      error: 'An error occurred',
    }
  }

}

export const signout = async () => {
  try {
    await deleteSession()
    return {
      success: true,
      message: 'Signed out successfully',
    }
  } catch (error) {
    console.error('Error in signout:', error)
    return {
      success: false,
      message: 'An error occurred',
      error: 'An error occurred',
    }
  } finally {
    redirect('/signin')
  }
}