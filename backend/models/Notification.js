import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipientRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    audience: {
      type: String,
      enum: ['all', 'staff-admin-and-owner'],
      default: 'all',
    },
    kind: {
      type: String,
      enum: ['match', 'complaint', 'lost-found', 'volunteer'],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    targetModule: {
      type: String,
      enum: ['dashboard', 'lost-found', 'complaints', 'volunteers', 'notifications'],
      default: 'dashboard',
    },
    readBy: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Notification = mongoose.model('Notification', notificationSchema);