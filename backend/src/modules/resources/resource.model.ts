import { Schema, model, models } from 'mongoose';

export interface ResourceDocument {
  _id: unknown;
  title: string;
  description?: string;
  kind: 'book' | 'pdf' | 'notes' | 'reference';
  classRef?: unknown | null;
  subject?: unknown | null;
  chapter?: unknown | null;
  language: 'bn' | 'en';
  /** Reference to private file storage (key/URL) — binaries are never stored in MongoDB. */
  url: string;
  visibility: 'draft' | 'published' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

const resourceSchema = new Schema<ResourceDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    description: { type: String, trim: true, maxlength: 4000 },
    kind: { type: String, enum: ['book', 'pdf', 'notes', 'reference'], required: true, default: 'notes' },
    classRef: { type: Schema.Types.ObjectId, ref: 'Class', default: null },
    subject: { type: Schema.Types.ObjectId, ref: 'Subject', default: null },
    chapter: { type: Schema.Types.ObjectId, ref: 'Chapter', default: null },
    language: { type: String, enum: ['bn', 'en'], required: true, default: 'bn' },
    url: { type: String, required: true, trim: true, maxlength: 2000 },
    visibility: { type: String, enum: ['draft', 'published', 'archived'], required: true, default: 'draft', index: true },
  },
  { timestamps: true }
);
export const LearningResource = models.LearningResource ?? model<ResourceDocument>('LearningResource', resourceSchema);

export interface ContentDocument {
  _id: unknown;
  kind: 'faq' | 'blog' | 'announcement' | 'home' | 'feature' | 'contact';
  title: string;
  body: string;
  status: 'draft' | 'published';
  createdAt: Date;
  updatedAt: Date;
}

const contentSchema = new Schema<ContentDocument>(
  {
    kind: { type: String, enum: ['faq', 'blog', 'announcement', 'home', 'feature', 'contact'], required: true },
    title: { type: String, required: true, trim: true, maxlength: 300 },
    body: { type: String, required: true, trim: true, maxlength: 20000 },
    status: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
  },
  { timestamps: true }
);
export const WebsiteContent = models.WebsiteContent ?? model<ContentDocument>('WebsiteContent', contentSchema);

export interface AdminNotificationDocument {
  _id: unknown;
  title: string;
  message: string;
  audience: string;
  publishAt?: Date | null;
  status: 'draft' | 'scheduled' | 'sent';
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<AdminNotificationDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    audience: { type: String, required: true, trim: true, maxlength: 200 },
    publishAt: { type: Date, default: null },
    status: { type: String, enum: ['draft', 'scheduled', 'sent'], required: true, default: 'draft' },
    createdBy: { type: String, trim: true },
  },
  { timestamps: true }
);
export const AdminNotification = models.AdminNotification ?? model<AdminNotificationDocument>('AdminNotification', notificationSchema);
