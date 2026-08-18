import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  category:
    | 'Bhajan Sandhya'
    | 'Satsang'
    | 'Janmashtami'
    | 'Navratri'
    | 'Mahaprasad'
    | 'Cultural Program'
    | 'Social Service'
    | 'Religious Function'
    | 'Other';
  date: string; // ISO date string or YYYY-MM-DD
  startTime: string;
  endTime?: string;
  location: string;
  coverImage: string;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Bhajan Sandhya',
        'Satsang',
        'Janmashtami',
        'Navratri',
        'Mahaprasad',
        'Cultural Program',
        'Social Service',
        'Religious Function',
        'Other',
      ],
      default: 'Religious Function',
    },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, default: '' },
    location: { type: String, required: true, default: 'Shreenath Bhakti Temple Hall' },
    coverImage: { type: String, required: true },
  },
  { timestamps: true }
);

export const Event: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>('Event', EventSchema);
