import { Response } from 'express';
import { commentService } from '../services/comment.service';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const commentController = {
  listByTask: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const comments = await commentService.listByTask(req.params.id, req.user!);
    return sendSuccess(res, comments, 200);
  }),

  create: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const comment = await commentService.create(
      req.params.id,
      req.body.content,
      req.user!
    );
    return sendSuccess(res, comment, 201, 'Comment added');
  }),

  remove: asyncHandler<AuthRequest>(async (req, res: Response) => {
    await commentService.remove(req.params.id, req.user!);
    return sendSuccess(res, null, 200, 'Comment deleted');
  }),
};
