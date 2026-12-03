import { User } from '../models/User.js';
import { generateToken } from '../utility/generateToken.js';
import { asSafeString, isValidEmail } from '../utility/validators.js';
import { sendEmail } from '../utility/sendEmail.js';

const ALLOWED_ROLES = new Set(['Student', 'Staff', 'Admin']);

export async function register(req, res, next) {
  try {
    const name = asSafeString(req.body?.name, 100);
    const email = asSafeString(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const requestedRole = asSafeString(req.body?.role, 20);
    const campus = asSafeString(req.body?.campus, 120) || 'Bahadurabad Main Campus';
    const batchOrDept = asSafeString(req.body?.batchOrDept, 120) || 'SMIT Student';

    if (name.length < 2) {
      return res.status(400).json({ message: 'Full name must be at least 2 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid campus email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const role = ALLOWED_ROLES.has(requestedRole) ? requestedRole : 'Student';

    const user = await User.create({
      name,
      email,
      password,
      role,
      campus,
      batchOrDept,
    });

    const token = generateToken(user);

    sendEmail({
      to: user.email,
      subject: 'Welcome to Saylani Mass IT Hub Portal',
      text: `Assalam-o-Alaikum ${user.name}, your Saylani Mass IT Hub campus account (${user.role}) is now active.`,
    }).catch(() => {});

    return res.status(201).json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const email = asSafeString(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    return res.json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res) {
  return res.json({ user: req.user.toJSON() });
}
