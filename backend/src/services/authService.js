import jwt from 'jsonwebtoken';
import User from '../models/User.js';

class AuthService {
  createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
  }

  generateToken(id) {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    });
  }

  async register(userData) {
    const { name, email, password, apartment } = userData;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw this.createError('Ya existe un usuario registrado con este correo electrónico', 409);
    }

    // El registro público siempre asigna el rol Inquilino
    const user = await User.create({
      name,
      email,
      password,
      apartment,
      role: 'Inquilino'
    });

    const token = this.generateToken(user._id);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        apartment: user.apartment
      },
      token
    };
  }

  async login(email, password) {
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      throw this.createError('Credenciales inválidas', 401);
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw this.createError('Credenciales inválidas', 401);
    }

    const token = this.generateToken(user._id);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        apartment: user.apartment
      },
      token
    };
  }

  async getCurrentUser(userId) {
    const user = await User.findById(userId).select('-password');

    if (!user) {
      throw this.createError('Usuario no encontrado', 404);
    }

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      apartment: user.apartment
    };
  }
}

export default new AuthService();
