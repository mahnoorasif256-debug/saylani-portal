import { Notification } from '../models/Notification.js';

function buildNotificationFilter(user) {
  if (['Admin', 'Staff'].includes(user.role)) {
    return {
      $or: [
        { recipientRef: user._id },
        { recipientRef: null },
        { audience: 'staff-admin-and-owner' },
      ],
    };
  }

  return {
    $or: [
      { recipientRef: user._id },
      { recipientRef: null, audience: 'all' },
    ],
  };
}

export async function getNotifications(req, res, next) {
  try {
    const docs = await Notification.find(buildNotificationFilter(req.user))
      .sort({ createdAt: -1 })
      .limit(50);

    const notifications = docs.map((doc) => ({
      id: String(doc._id),
      kind: doc.kind,
      title: doc.title,
      message: doc.message,
      timestamp: doc.createdAt,
      read: doc.readBy.some((id) => String(id) === String(req.user._id)),
      targetModule: doc.targetModule,
    }));

    return res.json({ notifications });
  } catch (error) {
    next(error);
  }
}

export async function markAsRead(req, res, next) {
  try {
    await Notification.findByIdAndUpdate(req.params.id, {
      $addToSet: { readBy: req.user._id },
    });
    return res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function markAllAsRead(req, res, next) {
  try {
    await Notification.updateMany(buildNotificationFilter(req.user), {
      $addToSet: { readBy: req.user._id },
    });
    return res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}