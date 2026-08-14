export function getAuthErrorMessage(error) {
  if (!error?.message) {
    return 'An unexpected error occurred. Please try again.'
  }

  const message = error.message.toLowerCase()

  if (message.includes('invalid login credentials')) {
    return 'Invalid email or password.'
  }
  if (message.includes('user already registered')) {
    return 'An account with this email already exists.'
  }
  if (message.includes('password should be at least')) {
    return 'Password must be at least 6 characters.'
  }
  if (message.includes('unable to validate email address')) {
    return 'Please enter a valid email address.'
  }
  if (message.includes('email not confirmed')) {
    return 'Please confirm your email before signing in.'
  }
  if (message.includes('signup is disabled')) {
    return 'Sign up is currently disabled. Contact support.'
  }

  return error.message
}
