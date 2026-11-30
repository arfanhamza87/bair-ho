/** A profile is complete once the user has given their name. */
export function isProfileComplete(profile: { full_name: string | null } | null | undefined) {
  return Boolean(profile?.full_name?.trim());
}
