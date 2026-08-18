import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICommitteeMember extends Document {
  name: string;
  designation: 'Chairman' | 'Secretary' | 'Treasurer' | 'Vice Chairman' | 'Joint Secretary' | 'Committee Member';
  photo: string;
  bio?: string;
  phone?: string;
  email?: string;
  socialLinks?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CommitteeMemberSchema = new Schema<ICommitteeMember>(
  {
    name: { type: String, required: true, trim: true },
    designation: {
      type: String,
      required: true,
      enum: ['Chairman', 'Secretary', 'Treasurer', 'Vice Chairman', 'Joint Secretary', 'Committee Member'],
      default: 'Committee Member',
    },
    photo: { type: String, required: true },
    bio: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    socialLinks: {
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      instagram: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const CommitteeMember: Model<ICommitteeMember> =
  mongoose.models.CommitteeMember || mongoose.model<ICommitteeMember>('CommitteeMember', CommitteeMemberSchema);
