import commentService from '../services/commentService.js';

export const addComment = async (req, res, next) => {
  try {
    const comment = await commentService.addComment(
      req.params.id,
      req.body.text,
      req.user.role,
      req.user._id
    );
    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
};

export const getCommentsByIncident = async (req, res, next) => {
  try {
    const comments = await commentService.getCommentsByIncident(
      req.params.id,
      req.user.role,
      req.user._id
    );
    res.json(comments);
  } catch (error) {
    next(error);
  }
};

export const updateComment = async (req, res, next) => {
  try {
    const comment = await commentService.updateComment(
      req.params.id,
      req.params.commentId,
      req.body.text,
      req.user.role,
      req.user._id
    );
    res.json(comment);
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req, res, next) => {
  try {
    const result = await commentService.deleteComment(
      req.params.id,
      req.params.commentId,
      req.user.role,
      req.user._id
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
};
