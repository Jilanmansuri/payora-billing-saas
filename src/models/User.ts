import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUserDocument extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  companyName?: string;
  role: 'admin' | 'member';
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    companyName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'admin',
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const User: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>('User', UserSchema);

export default User;
