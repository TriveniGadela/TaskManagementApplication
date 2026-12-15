import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IComment extends Document {
  _id: mongoose.Types.ObjectId;
  task: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    task: {
      type: Schema.Types.ObjectId,
      ref: 'Task',
      required: [true, 'Task reference is required'],
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    content: {
      type: String,
      required: [true, 'Comment content is required'],
      trim: true,
      minlength: [1, 'Comment cannot be empty'],
      maxlength: [2000, 'Comment cannot exceed 2000 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        ret.task = String(ret.task);
        if (ret.user && typeof ret.user === 'object' && '_id' in (ret.user as object)) {
          const pop = ret.user as { _id: unknown; fullName?: string; email?: string; role?: string };
          ret.author = {
            id: String(pop._id),
            fullName: pop.fullName ?? '',
            email: pop.email ?? '',
            role: pop.role ?? 'EMPLOYEE',
          };
          ret.user = String(pop._id);
        } else {
          ret.user = String(ret.user);
        }
        return ret;
      },
    },
  }
);

commentSchema.index({ task: 1, createdAt: -1 });
commentSchema.index({ user: 1 });

export const Comment: Model<IComment> = mongoose.model<IComment>('Comment', commentSchema);
