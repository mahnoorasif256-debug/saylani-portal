import { ChatMessage } from '../models/ChatMessage.js';
import { asSafeString } from '../utility/validators.js';

const VALID_CHANNELS = new Set(['general', 'lost-found', 'complaints', 'volunteers']);

export async function getMessages(req, res, next) {
  try {
    const channel = asSafeString(req.query?.channel, 30);
    const filter = VALID_CHANNELS.has(channel) ? { channel } : {};

    const messages = await ChatMessage.find(filter)
      .sort({ createdAt: 1 })
      .limit(100);

    return res.json({ messages: messages.map((m) => m.toJSON()) });
  } catch (error) {
    next(error);
  }
}

export async function sendMessage(req, res, next) {
  try {
    const channel = asSafeString(req.body?.channel, 30) || 'general';
    const text = asSafeString(req.body?.text, 1000);

    if (!VALID_CHANNELS.has(channel)) {
      return res.status(400).json({ message: 'Invalid campus chat channel.' });
    }
    if (!text) {
      return res.status(400).json({ message: 'Message text cannot be empty.' });
    }

    const message = await ChatMessage.create({
      channel,
      senderRef: req.user._id,
      senderName: req.user.name,
      senderRole: req.user.role,
      text,
    });

    const jsonMessage = message.toJSON();
    const io = req.app.get('io');
    if (io) {
      io.emit('chat:message', jsonMessage);
    }

    return res.status(201).json({ message: jsonMessage });
  } catch (error) {
    next(error);
  }
}

export async function deleteMessage(req, res, next) {
  try {
    const message = await ChatMessage.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found.' });
    }

    const isOwner = String(message.senderRef) === String(req.user._id);
    const isAdmin = req.user.role === 'Admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Only Admin or the sender can delete this message.' });
    }

    await message.deleteOne();
    const io = req.app.get('io');
    if (io) {
      io.emit('chat:deleted', { id: String(message._id) });
    }

    return res.json({ ok: true, id: String(message._id) });
  } catch (error) {
    next(error);
  }
}