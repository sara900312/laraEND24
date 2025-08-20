/**
 * Test utility to verify error message extraction works correctly
 * This helps debug the "[object Object]" error issue
 */

import { extractErrorMessage, extractSupabaseError, extractStoreError } from './errorMessageExtractor';

// Test various error types
export const testErrorHandling = () => {
  console.log('🧪 Testing error message extraction...');
  
  // Test 1: String error
  const stringError = "This is a string error";
  console.log('String error:', extractErrorMessage(stringError));
  
  // Test 2: Error object
  const errorObject = new Error("This is an Error object");
  console.log('Error object:', extractErrorMessage(errorObject));
  
  // Test 3: Supabase-style error
  const supabaseError = {
    message: "duplicate key value violates unique constraint",
    details: "Key (name)=(Test Store) already exists.",
    hint: "Use a different store name",
    code: "23505"
  };
  console.log('Supabase error:', extractSupabaseError(supabaseError));
  
  // Test 4: Store-specific error
  console.log('Store error:', extractStoreError(supabaseError));
  
  // Test 5: Object without message
  const objectError = { someProperty: "value", anotherProperty: 123 };
  console.log('Object error:', extractErrorMessage(objectError));
  
  // Test 6: Null/undefined
  console.log('Null error:', extractErrorMessage(null));
  console.log('Undefined error:', extractErrorMessage(undefined));
  
  // Test 7: Complex nested object
  const complexError = {
    error: {
      message: "Nested error message"
    }
  };
  console.log('Complex error:', extractErrorMessage(complexError));
  
  console.log('✅ Error handling tests completed');
};

// Function to simulate store creation error
export const simulateStoreCreationError = async () => {
  try {
    // Simulate a common error
    throw {
      message: "duplicate key value violates unique constraint \"stores_name_key\"",
      details: "Key (name)=(Test Store) already exists.",
      hint: null,
      code: "23505"
    };
  } catch (error) {
    console.log('Simulated store error:', extractStoreError(error));
    return extractStoreError(error);
  }
};

export default testErrorHandling;
