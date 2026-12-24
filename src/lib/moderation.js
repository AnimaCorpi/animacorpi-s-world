import { base44 } from '@/api/base44Client';

// Returns the currently active posting restrictions for a user.
// Restrictions are stored on their ReportUser records by the admin dashboard.
export async function getActiveBlocks(userId) {
  const empty = { postsBlocked: false, forumBlocked: false, postsUntil: null, forumUntil: null };
  if (!userId) return empty;

  let reports = [];
  try {
    reports = await base44.entities.ReportUser.filter({ reported_user_id: userId }, '-created_date');
  } catch (error) {
    console.error('Error loading restrictions:', error);
    return empty;
  }

  const now = new Date();
  const isActive = (value) => !!value && new Date(value) > now;

  const postsUntil = reports
    .map(r => r.blocked_posts_until)
    .filter(isActive)
    .sort()
    .pop() || null;
  const forumUntil = reports
    .map(r => r.blocked_forum_until)
    .filter(isActive)
    .sort()
    .pop() || null;

  return {
    postsBlocked: !!postsUntil,
    forumBlocked: !!forumUntil,
    postsUntil,
    forumUntil
  };
}