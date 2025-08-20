/**
 * Utility functions for error handling and logging
 */

// Debug mode flag - set to true to enable detailed error debugging
const DEBUG_ERRORS = true;

/**
 * Safely extracts error message from various error types
 * Prevents "[object Object]" display in console logs
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  if (error && typeof error === 'object') {
    // Handle specific Supabase error structure
    const supabaseError = error as any;
    if (supabaseError.message) {
      return supabaseError.message;
    }

    // Try to extract key information from the error object
    const errorParts = [];
    if (supabaseError.code) errorParts.push(`Code: ${supabaseError.code}`);
    if (supabaseError.details) errorParts.push(`Details: ${supabaseError.details}`);
    if (supabaseError.hint) errorParts.push(`Hint: ${supabaseError.hint}`);
    if (supabaseError.statusText) errorParts.push(`Status: ${supabaseError.statusText}`);

    if (errorParts.length > 0) {
      return errorParts.join(' | ');
    }

    try {
      // Try to stringify the object, with fallback for circular references
      return JSON.stringify(error, null, 2);
    } catch (e) {
      // If JSON.stringify fails (circular reference), try toString
      const toString = error.toString();
      if (toString === '[object Object]') {
        // Extract object keys and values manually
        try {
          const keys = Object.keys(error);
          if (keys.length > 0) {
            return keys.map(key => `${key}: ${(error as any)[key]}`).join(', ');
          }
        } catch (keyError) {
          // Fall back to constructor name if available
          return error.constructor?.name || 'Unknown Error Object';
        }
      }
      return toString;
    }
  }

  return String(error);
}

/**
 * Safely extracts error stack trace
 */
export function getErrorStack(error: unknown): string | undefined {
  if (error instanceof Error) {
    return error.stack;
  }
  return undefined;
}

/**
 * Creates a safe error object for logging
 */
export function createErrorLog(error: unknown, context?: Record<string, any>) {
  return {
    error: getErrorMessage(error),
    stack: getErrorStack(error),
    timestamp: new Date().toISOString(),
    ...context
  };
}

/**
 * Safely logs error with consistent format
 */
export function logError(message: string, error: unknown, context?: Record<string, any>) {
  console.error(message, createErrorLog(error, context));
}

/**
 * Handles Supabase-specific errors with better context
 */
export function handleSupabaseError(error: any, operation: string, data?: any) {
  // Debug the error structure if debugging is enabled
  if (DEBUG_ERRORS) {
    debugError(error, `Supabase error in ${operation}`);
  }

  const errorLog = {
    operation,
    error: getErrorMessage(error),
    details: error?.details || 'No details available',
    hint: error?.hint || 'No hint available',
    code: error?.code || 'No code available',
    data: data || undefined
  };

  console.error(`❌ Supabase error in ${operation}:`, errorLog);
  return errorLog;
}

/**
 * Debug function to analyze error object structure
 */
export function debugError(error: unknown, context: string = 'Error') {
  if (!DEBUG_ERRORS) return;

  console.group(`🔍 Debug ${context}`);

  try {
    console.log('Type:', typeof error);
    console.log('Constructor:', error?.constructor?.name);
    console.log('instanceof Error:', error instanceof Error);

    if (error && typeof error === 'object') {
      console.log('Keys:', Object.keys(error));
      console.log('Prototype:', Object.getPrototypeOf(error));

      // Try different ways to extract information
      const errorObj = error as any;
      console.log('Direct properties:');
      console.log('  message:', errorObj.message);
      console.log('  code:', errorObj.code);
      console.log('  details:', errorObj.details);
      console.log('  hint:', errorObj.hint);
      console.log('  statusText:', errorObj.statusText);
      console.log('  status:', errorObj.status);
    }

    console.log('String representation:', String(error));
    console.log('toString():', error?.toString?.());

    try {
      console.log('JSON.stringify:', JSON.stringify(error, null, 2));
    } catch (e) {
      console.log('JSON.stringify failed:', e.message);
    }

  } catch (debugError) {
    console.log('Debug error:', debugError);
  } finally {
    console.groupEnd();
  }
}
