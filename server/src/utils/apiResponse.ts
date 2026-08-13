export type ApiSuccess<T> = {
  success: true
  message?: string
  data: T
}

export type ApiFail = {
  success: false
  message: string
  data?: null
}

export function ok<T>(data: T, message?: string): ApiSuccess<T> {
  return { success: true, data, ...(message ? { message } : {}) }
}

export function fail(message: string): ApiFail {
  return { success: false, message, data: null }
}

export class AppError extends Error {
  status: number

  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}
