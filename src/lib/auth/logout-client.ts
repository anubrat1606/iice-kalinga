/**
 * Client-side sign-out: actually clears the httpOnly session cookie via the
 * logout API, then hard-redirects to /login. A full reload (not router.push)
 * guarantees all client state is dropped and the cleared-cookie state is live —
 * so hitting /admin afterwards is correctly bounced to login.
 */
export async function logoutAndRedirect() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // Redirect regardless — the user still ends up signed out at the login page.
  }
  window.location.href = "/login";
}
