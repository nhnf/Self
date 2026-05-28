// ─── Custom Error Hierarchy ───────────────────────────────────────────────────

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} tidak ditemukan`, 404, 'NOT_FOUND');
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class AuthError extends AppError {
  constructor(message = 'Sesi tidak valid atau telah kedaluwarsa') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class DatabaseError extends AppError {
  constructor(message = 'Terjadi kesalahan pada database') {
    super(message, 500, 'DATABASE_ERROR');
  }
}

/**
 * Wraps a Supabase error into a typed AppError.
 */
export function handleSupabaseError(error: { message: string; code?: string }): never {
  if (error.code === 'PGRST116') throw new NotFoundError('Data');
  throw new DatabaseError(error.message);
}
