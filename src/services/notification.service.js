import { Notification } from '../models/index.js';

export const notify = (type, title, body, link) =>
  Notification.create({ type, title, body, link }).catch((err) => console.error('Notification failed:', err.message));

export async function listNotifications(userId, { page, limit }) {
  const [items, total, unread] = await Promise.all([
    Notification.find().sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(),
    Notification.countDocuments(),
    Notification.countDocuments({ readBy: { $ne: userId } }),
  ]);
  return {
    items: items.map(({ readBy, ...n }) => ({ ...n, read: readBy.some((id) => id.equals(userId)) })),
    meta: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)), unread },
  };
}
export const markRead = (userId, id) =>
  Notification.updateMany(id ? { _id: id } : { readBy: { $ne: userId } }, { $addToSet: { readBy: userId } });
