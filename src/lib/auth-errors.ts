const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Google sign-in was cancelled.",
  account_blocked: "This account has been blocked. Contact support if you believe this is a mistake.",
  state_mismatch: "Google sign-in expired or could not be verified. Please try again.",
  state_not_found: "Google sign-in expired or could not be verified. Please try again.",
  invalid_callback_request: "Google sign-in returned an invalid response. Please try again.",
  no_code: "Google sign-in was not completed. Please try again.",
  invalid_code: "Google sign-in could not be completed. Please try again.",
  unable_to_get_user_info: "Google did not return the account information required to sign in.",
  email_not_found: "Google did not share an email address for this account.",
  account_not_linked:
    "An account with this email already exists. Sign in with your password, or use a different Google account.",
  provider_not_found: "Google sign-in is not configured on the server.",
  unable_to_create_session: "Could not create a session for this account.",
  unable_to_create_user: "Could not create an account with this Google profile.",
  signup_disabled: "New account registration with Google is disabled.",
  email_not_verified: "Your Google email address could not be verified.",
  session_not_found: "We could not find a signed-in session after Google sign-in. Please try again.",
};

/** Map Better Auth OAuth error codes to safe, user-facing messages. */
export function oauthErrorMessage(
  code: string | null | undefined,
  description?: string | null,
): string | null {
  if (!code) return null;
  const normalized = code.trim().toLowerCase();
  const known = OAUTH_ERROR_MESSAGES[normalized];
  if (known) return known;

  const detail = description?.trim();
  if (normalized === "access_denied" || detail === "access_denied") {
    return OAUTH_ERROR_MESSAGES.access_denied;
  }
  return "Google sign-in failed. Please try again.";
}
