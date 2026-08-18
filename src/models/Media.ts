import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMedia extends Document {
  eventId: mongoose.Types.ObjectId;
  type: 'photo' | 'video';
  url: string;
  publicId?: string;
  thumbnail?: string;
  title?: string;
  caption?: string;
  uploaderName: string;
  uploaderPhone?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    type: { type: String, enum: ['photo', 'video'], required: true, default: 'photo' },
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    title: { type: String, default: '' },
    caption: { type: String, default: '' },
    uploaderName: { type: String, required: true, default: 'Devotee' },
    uploaderPhone: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Media: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>('Media', MediaSchema);
