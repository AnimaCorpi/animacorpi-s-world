import { base44 } from '@/api/base44Client';

// Deletes a user together with the forum content they authored.
export async function deleteUserAndContent(userId) {
  const [threads, comments] = await Promise.all([
    base44.entities.ForumThread.filter({ author_id: userId }),
    base44.entities.ForumComment.filter({ author_id: userId })
  ]);

  for (const thread of threads) {
    await base44.entities.ForumThread.delete(thread.id);
  }

  for (const comment of comments) {
    await base44.entities.ForumComment.delete(comment.id);
  }

  await base44.entities.User.delete(userId);
}