export interface ApiResponse<T> {
  data: T
  meta?: {
    cursor?: string | null
    total?: number
    hasMore?: boolean
  }
}

export interface ApiError {
  error: {
    code: string
    message: string
  }
}

export type ApiResult<T> = ApiResponse<T> | ApiError
