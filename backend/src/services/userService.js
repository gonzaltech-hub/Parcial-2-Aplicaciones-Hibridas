import User from '../models/User.js';

class UserService {
  createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
  }

  async getAllUsers() {
    return await User.find().select('-password').sort({ createdAt: -1 });
  }

  async getUserById(userId) {
    const user = await User.findById(userId).select('-password');

    if (!user) {
      throw this.createError('Usuario no encontrado', 404);
    }

    return user;
  }

  async createUser(userData) {
    const { name, email, password, apartment, role } = userData;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw this.createError('Ya existe un usuario registrado con este correo electrónico', 409);
    }

    const user = await User.create({
      name,
      email,
      password,
      apartment,
      role: role || 'Inquilino'
    });

    return user.toJSON();
  }

  async updateUser(userId, updateData) {
    const user = await User.findById(userId);

    if (!user) {
      throw this.createError('Usuario no encontrado', 404);
    }

    const { name, email, apartment, role, password } = updateData;

    if (email !== undefined && email.toLowerCase() !== user.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        throw this.createError('Ya existe un usuario registrado con este correo electrónico', 409);
      }
      user.email = email;
    }

    if (name !== undefined) user.name = name;
    if (apartment !== undefined) user.apartment = apartment;
    if (role !== undefined) user.role = role;
    // Solo actualizamos la contraseña si se envía un valor no vacío
    if (password) user.password = password;

    await user.save();
    return user.toJSON();
  }

  async deleteUser(userId, currentAdminId) {
    if (userId.toString() === currentAdminId.toString()) {
      throw this.createError('No puedes eliminar tu propia cuenta de administrador', 400);
    }

    const user = await User.findById(userId);

    if (!user) {
      throw this.createError('Usuario no encontrado', 404);
    }

    await user.deleteOne();
    return { message: 'Usuario eliminado correctamente' };
  }
}

export default new UserService();
