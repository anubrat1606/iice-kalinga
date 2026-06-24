/** Change the signed-in user's password. Returns a uniform {ok, message}. */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    return {
      ok: res.ok && data.ok === true,
      message: data.message || (res.ok ? "Password updated." : "Could not update password."),
    };
  } catch {
    return { ok: false, message: "Network error. Please try again." };
  }
}
