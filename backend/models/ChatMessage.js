import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    channel: {
      type: String,
      enum: ['general', 'lost-found', 'complaints', 'volunteers'],
      default: 'general',
      index: true,
    },
    senderRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
    },
    senderRole: {
      type: String,
      enum: ['Student', 'Staff', 'Admin'],
      default: 'Student',
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        ret.senderId = String(ret.senderRef);
        delete ret._id;
        delete ret.__v;
        delete ret.senderRef;
        return ret;
      },
    },
  }
);

export const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
