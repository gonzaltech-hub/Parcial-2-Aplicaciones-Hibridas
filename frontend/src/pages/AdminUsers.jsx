import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import './Admin.css';

const initialFormState = {
  name: '',
  email: '',
  apartment: '',
  role: 'Inquilino',
  password: ''
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenCreate = () => {
    setEditingUserId(null);
    setFormData(initialFormState);
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const handleOpenEdit = (selectedUser) => {
    setEditingUserId(selectedUser._id);
    setFormData({
      name: selectedUser.name || '',
      email: selectedUser.email || '',
      apartment: selectedUser.apartment || '',
      role: selectedUser.role || 'Inquilino',
      password: ''
    });
    setError('');
    setSuccess('');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingUserId(null);
    setFormData(initialFormState);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      apartment: formData.apartment.trim(),
      role: formData.role
    };

    if (payload.name.length < 2) {
      setError('El nombre debe tener al menos 2 caracteres.');
      return;
    }

    if (!payload.apartment) {
      setError('El número de departamento es obligatorio.');
      return;
    }

    if (!editingUserId && formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (editingUserId && formData.password && formData.password.length < 6) {
      setError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (formData.password) {
      payload.password = formData.password;
    }

    try {
      setSubmitting(true);
      if (editingUserId) {
        await userService.updateUser(editingUserId, payload);
        setSuccess('Usuario actualizado correctamente.');
      } else {
        await userService.createUser(payload);
        setSuccess('Usuario creado correctamente.');
      }
      setShowForm(false);
      setEditingUserId(null);
      setFormData(initialFormState);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo guardar el usuario.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (userId) => {
    setError('');
    setSuccess('');

    try {
      await userService.deleteUser(userId);
      setConfirmDeleteId(null);
      setSuccess('Usuario eliminado correctamente.');
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo eliminar el usuario.');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="admin-page">
      <div className="container">
        <button onClick={() => navigate('/admin')} className="back-btn">
          ← Volver al BackOffice
        </button>

        <div className="admin-header">
          <div>
            <h1>Gestión de Usuarios</h1>
            <p className="subtitle">Alta, edición y administración de cuentas del consorcio</p>
          </div>
          {!showForm && (
            <button onClick={handleOpenCreate} className="btn btn-primary">
              Nuevo Usuario
            </button>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {showForm && (
          <div className="card user-form-card">
            <h3>{editingUserId ? 'Editar Usuario' : 'Crear Nuevo Usuario'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="user-form-grid">
                <div className="form-group">
                  <label>Nombre Completo *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={50}
                    placeholder="Ej: María Gómez"
                  />
                </div>

                <div className="form-group">
                  <label>Correo Electrónico *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="usuario@consorcio.com"
                  />
                </div>

                <div className="form-group">
                  <label>Departamento *</label>
                  <input
                    type="text"
                    name="apartment"
                    value={formData.apartment}
                    onChange={handleChange}
                    required
                    placeholder="Ej: 5A, Oficina PB"
                  />
                </div>

                <div className="form-group">
                  <label>Rol *</label>
                  <select name="role" value={formData.role} onChange={handleChange}>
                    <option value="Inquilino">Inquilino</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>
                    {editingUserId ? 'Nueva Contraseña (opcional)' : 'Contraseña *'}
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required={!editingUserId}
                    minLength={editingUserId ? undefined : 6}
                    placeholder={
                      editingUserId
                        ? 'Dejar vacío para mantener la actual'
                        : 'Mínimo 6 caracteres'
                    }
                  />
                </div>
              </div>

              <div className="user-form-actions">
                <button
                  type="button"
                  onClick={handleCancelForm}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting
                    ? 'Guardando...'
                    : editingUserId
                      ? 'Guardar Cambios'
                      : 'Crear Usuario'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading">Cargando usuarios...</div>
        ) : (
          <div className="card users-table-card">
            <div className="table-responsive">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Depto</th>
                    <th>Rol</th>
                    <th>Registro</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = u._id === currentUser?.id;

                    return (
                      <tr key={u._id}>
                        <td>
                          <strong>{u.name}</strong>
                          {isSelf && <span className="self-tag">(Tu cuenta)</span>}
                        </td>
                        <td>{u.email}</td>
                        <td>{u.apartment}</td>
                        <td>
                          <span className={`badge badge-${u.role}`}>{u.role}</span>
                        </td>
                        <td>{formatDate(u.createdAt)}</td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(u)}
                              className="btn btn-secondary btn-sm"
                            >
                              Editar
                            </button>

                            {confirmDeleteId === u._id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(u._id)}
                                  className="btn btn-danger btn-sm"
                                >
                                  Confirmar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="btn btn-secondary btn-sm"
                                >
                                  Cancelar
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(u._id)}
                                className="btn btn-danger btn-sm"
                                disabled={isSelf}
                                title={
                                  isSelf
                                    ? 'No podés eliminar tu propia cuenta'
                                    : 'Eliminar usuario'
                                }
                              >
                                Eliminar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
