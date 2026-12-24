import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));

    const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
    const firstName = body.firstName || user.first_name || user.full_name || 'A new member';
    const lastName = body.lastName || user.last_name || '';
    const username = body.username || user.username || '';
    const age = body.age;

    const notifications = admins
      .filter((admin) => admin.id !== user.id)
      .map((admin) => ({
        user_id: admin.id,
        type: 'admin_message',
        title: 'New User Registration',
        message: `${firstName} ${lastName} (@${username}) has joined.${age ? ` Age: ${age}` : ''}`.replace(/\s+/g, ' ').trim(),
        related_id: user.id,
        action_url: '/Admin',
        read: false
      }));

    if (notifications.length) {
      await base44.asServiceRole.entities.Notification.bulkCreate(notifications);
    }

    return Response.json({ ok: true, notified: notifications.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}