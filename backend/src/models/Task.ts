import mongoose, { Document, Model, Schema } from 'mongoose';
import { TaskPriority, TaskStatus } from '../types';
import { toDateOnlyString } from '../utils/dateUtils';

export interface ITask extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  assignedTo: mongoose.Types.ObjectId | null;
  assignee: string;
  createdBy: mongoose.Types.ObjectId;
  priority: TaskPriority;
  status: TaskStatus;
  startDate: Date;
  dueDate: Date;
  completionDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [3, 'Task title must be at least 3 characters'],
      maxlength: [200, 'Task title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
      default: '',
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: [100, 'Assignee name cannot exceed 100 characters'],
      default: '',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator reference is required'],
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'completed'],
      default: 'todo',
    },
    startDate: {
      type: Date,
      default: () => new Date(),
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
      validate: {
        validator(this: ITask, value: Date): boolean {
          if (!this.startDate || !value) return true;
          return toDateOnlyString(value) >= toDateOnlyString(this.startDate);
        },
        message: 'Due date must be on or after start date',
      },
    },
    completionDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;

        ret.startDate = toDateOnlyString(ret.startDate as Date | string);
        ret.dueDate = toDateOnlyString(ret.dueDate as Date | string);
        ret.completionDate = ret.completionDate
          ? new Date(ret.completionDate as Date | string).toISOString()
          : null;

        if (ret.assignedTo && typeof ret.assignedTo === 'object' && '_id' in (ret.assignedTo as object)) {
          const pop = ret.assignedTo as { _id: unknown; fullName?: string; email?: string };
          ret.assignedToUser = {
            id: String(pop._id),
            fullName: pop.fullName ?? '',
            email: pop.email ?? '',
          };
          ret.assignedTo = String(pop._id);
        } else if (ret.assignedTo) {
          ret.assignedTo = String(ret.assignedTo);
        } else {
          ret.assignedTo = null;
        }

        if (ret.createdBy && typeof ret.createdBy === 'object' && '_id' in (ret.createdBy as object)) {
          const pop = ret.createdBy as { _id: unknown; fullName?: string; email?: string };
          ret.createdByUser = {
            id: String(pop._id),
            fullName: pop.fullName ?? '',
            email: pop.email ?? '',
          };
          ret.createdBy = String(pop._id);
        } else if (ret.createdBy) {
          ret.createdBy = String(ret.createdBy);
        }

        return ret;
      },
    },
  }
);

taskSchema.index({ createdBy: 1, createdAt: -1 });
taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ status: 1, priority: 1 });
taskSchema.index({ dueDate: 1, status: 1 });
taskSchema.index({ title: 'text', description: 'text', assignee: 'text' });

taskSchema.pre('save', function syncCompletionDate(next) {
  if (this.isModified('status')) {
    if (this.status === 'completed' && !this.completionDate) {
      this.completionDate = new Date();
    } else if (this.status !== 'completed') {
      this.completionDate = null;
    }
  }
  next();
});

export const Task: Model<ITask> = mongoose.model<ITask>('Task', taskSchema);
