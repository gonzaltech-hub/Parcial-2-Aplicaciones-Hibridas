import { useState } from 'react';

const CommentSection = ({
  comments,
  currentUser,
  formatDate,
  onAddComment,
  onUpdateComment,
  onDeleteComment
}) => {
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    const trimmedText = newComment.trim();
    if (!trimmedText) return;

    setError('');
    setSuccess('');

    try {
      setSubmitting(true);
      await onAddComment(trimmedText);
      setNewComment('');
      setSuccess('Comentario publicado correctamente.');
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo publicar el comentario.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (comment) => {
    setEditingId(comment._id);
    setEditingText(comment.text);
    setConfirmDeleteId(null);
    setError('');
    setSuccess('');
  };

  const handleSaveEdit = async (e, commentId) => {
    e.preventDefault();
    const trimmedText = editingText.trim();
    if (!trimmedText) {
      setError('El comentario no puede quedar vacío.');
      return;
    }

    setError('');
    setSuccess('');

    try {
      setSubmitting(true);
      await onUpdateComment(commentId, trimmedText);
      setEditingId(null);
      setEditingText('');
      setSuccess('Comentario actualizado correctamente.');
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar el comentario.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    setError('');
    setSuccess('');

    try {
      setSubmitting(true);
      await onDeleteComment(commentId);
      setConfirmDeleteId(null);
      setSuccess('Comentario eliminado correctamente.');
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo eliminar el comentario.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="detail-section comments-section">
      <h3>Actividad y Comentarios</h3>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="comments-list">
        {comments.length === 0 ? (
          <p className="comments-empty">Aún no hay comentarios.</p>
        ) : (
          comments.map((comment) => {
            const isOwnComment = comment.author?._id === currentUser?.id;
            const isAuthorAdmin =
              comment.author?.role === 'Administrador' ||
              (isOwnComment && currentUser?.role === 'Administrador');
            const canManage = currentUser?.role === 'Administrador' || isOwnComment;

            return (
              <div key={comment._id} className="comment-item">
                <div className="comment-header">
                  <div className="comment-author">
                    <strong>{comment.author?.name || 'Usuario eliminado'}</strong>
                    {isAuthorAdmin && <span className="comment-author-tag">Administrador</span>}
                    {isOwnComment && <span className="comment-author-tag comment-author-self">Vos</span>}
                  </div>
                  <span className="comment-date">{formatDate(comment.createdAt)}</span>
                </div>

                {editingId === comment._id ? (
                  <form
                    onSubmit={(e) => handleSaveEdit(e, comment._id)}
                    className="comment-edit-form"
                  >
                    <textarea
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      rows="3"
                      maxLength={500}
                      required
                    />
                    <div className="comment-actions">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditingText('');
                        }}
                        className="btn btn-secondary btn-sm"
                        disabled={submitting}
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm"
                        disabled={submitting || !editingText.trim()}
                      >
                        Guardar
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="comment-text">{comment.text}</p>
                    {canManage && (
                      <div className="comment-actions">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(comment)}
                          className="btn btn-secondary btn-sm"
                          disabled={submitting}
                        >
                          Editar
                        </button>

                        {confirmDeleteId === comment._id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDelete(comment._id)}
                              className="btn btn-danger btn-sm"
                              disabled={submitting}
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="btn btn-secondary btn-sm"
                              disabled={submitting}
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(comment._id)}
                            className="btn btn-danger btn-sm"
                            disabled={submitting}
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleCreate} className="comment-form">
        <div className="form-group">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Escribí una actualización o comentario..."
            rows="3"
            maxLength={500}
          />
          <span className="char-counter">{newComment.length}/500</span>
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || !newComment.trim()}
        >
          {submitting ? 'Publicando...' : 'Publicar Comentario'}
        </button>
      </form>
    </div>
  );
};

export default CommentSection;
