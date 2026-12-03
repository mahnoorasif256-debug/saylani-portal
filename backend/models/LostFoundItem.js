import mongoose from 'mongoose';

const lostFoundSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    type: {
      type: String,
      enum: ['Lost', 'Found'],
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    keywords: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    status: {
      type: String,
      enum: ['Pending', 'Found'],
      default: 'Pending',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    postedByRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    postedBy: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        ret.postedById = String(ret.postedByRef);
        delete ret._id;
        delete ret.__v;
        delete ret.postedByRef;
        return ret;
      },
    },
  }
);

export const LostFoundItem = mongoose.model('LostFoundItem', lostFoundSchema);
