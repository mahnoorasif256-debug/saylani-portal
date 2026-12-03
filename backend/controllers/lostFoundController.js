import { LostFoundItem } from '../models/LostFoundItem.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { findMatchesForItem } from '../utility/keywordMatcher.js';
import { sendEmail } from '../utility/sendEmail.js';
import { deleteCloudinaryImage, uploadImageBuffer } from '../utility/uploadImage.js';
import { asSafeString, parseKeywordsInput } from '../utility/validators.js';

function formatNotification(doc) {
  return {
    id: String(doc._id),
    kind: doc.kind,
    title: doc.title,
    message: doc.message,
    timestamp: doc.createdAt,
    read: false,
    targetModule: doc.targetModule,
  };
}

export async function getItems(_req, res, next) {
  try {
    const items = await LostFoundItem.find().sort({ createdAt: -1 });
    return res.json({ items: items.map((item) => item.toJSON()) });
  } catch (error) {
    next(error);
  }
}

export async function createItem(req, res, next) {
  try {
    const title = asSafeString(req.body?.title, 140);
    const type = asSafeString(req.body?.type, 10);
    const category = asSafeString(req.body?.category, 60) || 'Other';
    const location = asSafeString(req.body?.location, 140);
    const description = asSafeString(req.body?.description, 1000);
    const keywords = parseKeywordsInput(req.body?.keywords);

    if (title.length < 3 || !['Lost', 'Found'].includes(type) || !location || description.length < 8) {
      return res.status(400).json({
        message: 'Valid title, type (Lost/Found), location, and description are required.',
      });
    }

    const { imageUrl, imagePublicId } = await uploadImageBuffer(req.file);

    const created = await LostFoundItem.create({
      title,
      type,
      category,
      keywords,
      description,
      location,
      status: 'Pending',
      imageUrl,
      imagePublicId,
      postedByRef: req.user._id,
      postedBy: req.user.name,
    });

    const jsonItem = created.toJSON();
    const io = req.app.get('io');
    if (io) {
      io.emit('lostFound:created', jsonItem);
    }

    const candidates = await LostFoundItem.find({
      _id: { $ne: created._id },
      type: type === 'Lost' ? 'Found' : 'Lost',
      status: 'Pending',
    });

    const matches = findMatchesForItem(created, candidates);

    if (matches.length > 0) {
      const topMatch = matches[0];
      const matchNotification = await Notification.create({
        kind: 'match',
        title: 'Potential Lost & Found Match',
        message: `New ${type.toLowerCase()} item "${title}" matches "${topMatch.item.title}" (${topMatch.sharedKeywords.join(', ')}).`,
        targetModule: 'lost-found',
      });

      if (io) {
        io.emit('notification:new', formatNotification(matchNotification));
      }

      const matchedOwner = await User.findById(topMatch.item.postedByRef).select('email name');
      if (matchedOwner?.email) {
        sendEmail({
          to: matchedOwner.email,
          subject: `Potential Match Found: ${topMatch.item.title}`,
          text: `Hello ${matchedOwner.name}, a new ${type.toLowerCase()} item "${title}" at ${location} shares keywords (${topMatch.sharedKeywords.join(', ')}) with your post.`,
        }).catch(() => {});
      }
    } else {
      const notification = await Notification.create({
        kind: 'lost-found',
        title: `${type} Report Published`,
        message: `"${title}" at ${location} is now listed as Pending.`,
        targetModule: 'lost-found',
      });
      if (io) {
        io.emit('notification:new', formatNotification(notification));
      }
    }

    return res.status(201).json({ item: jsonItem, matchesCount: matches.length });
  } catch (error) {
    next(error);
  }
}

export async function updateItem(req, res, next) {
  try {
    const item = await LostFoundItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Lost & Found item not found.' });
    }

    const isOwner = String(item.postedByRef) === String(req.user._id);
    const isAdmin = req.user.role === 'Admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Only Admin or the item owner can edit this post.' });
    }

    const title = asSafeString(req.body?.title, 140);
    const location = asSafeString(req.body?.location, 140);
    const description = asSafeString(req.body?.description, 1000);
    const category = asSafeString(req.body?.category, 60);

    if (title) item.title = title;
    if (location) item.location = location;
    if (description) item.description = description;
    if (category) item.category = category;
    if (req.body?.keywords !== undefined) {
      item.keywords = parseKeywordsInput(req.body.keywords);
    }

    await item.save();
    const jsonItem = item.toJSON();

    const io = req.app.get('io');
    if (io) io.emit('lostFound:updated', jsonItem);

    return res.json({ item: jsonItem });
  } catch (error) {
    next(error);
  }
}

export async function updateItemStatus(req, res, next) {
  try {
    const status = asSafeString(req.body?.status, 20);
    if (!['Pending', 'Found'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending or Found.' });
    }

    const item = await LostFoundItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Lost & Found item not found.' });
    }

    const isOwner = String(item.postedByRef) === String(req.user._id);
    const isStaffOrAdmin = ['Admin', 'Staff'].includes(req.user.role);
    if (!isOwner && !isStaffOrAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this item status.' });
    }

    item.status = status;
    await item.save();
    const jsonItem = item.toJSON();

    const io = req.app.get('io');
    if (io) io.emit('lostFound:updated', jsonItem);

    const notification = await Notification.create({
      kind: 'lost-found',
      title: 'Lost & Found Status Updated',
      message: `"${item.title}" was marked as ${status}.`,
      targetModule: 'lost-found',
    });
    if (io) io.emit('notification:new', formatNotification(notification));

    return res.json({ item: jsonItem });
  } catch (error) {
    next(error);
  }
}

export async function deleteItem(req, res, next) {
  try {
    const item = await LostFoundItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Lost & Found item not found.' });
    }

    const isOwner = String(item.postedByRef) === String(req.user._id);
    const isAdmin = req.user.role === 'Admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Only Admin or the item owner can delete this item.' });
    }

    await deleteCloudinaryImage(item.imagePublicId);
    await item.deleteOne();

    const io = req.app.get('io');
    if (io) io.emit('lostFound:deleted', { id: String(item._id) });

    return res.json({ message: 'Item removed successfully.', id: String(item._id) });
  } catch (error) {
    next(error);
  }
}