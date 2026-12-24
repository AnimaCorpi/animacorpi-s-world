// Shared NSFW / age-gate helpers used across the site.
export function calculateAge(birthdate) {
  if (!birthdate) return 0;
  const today = new Date();
  const birth = new Date(birthdate);
  if (isNaN(birth.getTime())) return 0;
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// Admins and verified 18+ users may see NSFW content.
export function canViewNSFW(user) {
  if (!user || !user.birthdate) return false;
  return user.role === 'admin' || calculateAge(user.birthdate) >= 18;
}

// Filters a list of records that carry an `is_nsfw` flag.
export function filterNSFW(items, user) {
  if (canViewNSFW(user)) return items;
  return items.filter(item => !item.is_nsfw);
}