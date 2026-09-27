const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("../database/database");

const JWT_SECRET =
  process.env.JWT_SECRET ||
  "aeromind-development-secret";

function registerUser(
  name,
  email,
  password
) {
  const normalizedEmail =
    email.trim().toLowerCase();

  const existingUser =
    db.prepare(`
      SELECT id
      FROM users
      WHERE email = ?
    `).get(normalizedEmail);

  if (existingUser) {
    throw new Error(
      "An account with this email already exists."
    );
  }

  const passwordHash =
    bcrypt.hashSync(password, 12);

  const result = db.prepare(`
    INSERT INTO users (
      name,
      email,
      password_hash,
      created_at
    )
    VALUES (
      ?,
      ?,
      ?,
      ?
    )
  `).run(
    name.trim(),
    normalizedEmail,
    passwordHash,
    new Date().toISOString()
  );

  return db.prepare(`
    SELECT
      id,
      name,
      email,
      created_at
    FROM users
    WHERE id = ?
  `).get(result.lastInsertRowid);
}

function loginUser(
  email,
  password
) {
  const normalizedEmail =
    email.trim().toLowerCase();

  const user =
    db.prepare(`
      SELECT *
      FROM users
      WHERE email = ?
    `).get(normalizedEmail);

  if (!user) {
    throw new Error(
      "Invalid email or password."
    );
  }

  const passwordValid =
    bcrypt.compareSync(
      password,
      user.password_hash
    );

  if (!passwordValid) {
    throw new Error(
      "Invalid email or password."
    );
  }

  const token =
    jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

  return {
    token,

    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      created_at:
        user.created_at,
    },
  };
}

function verifyToken(token) {
  return jwt.verify(
    token,
    JWT_SECRET
  );
}

module.exports = {
  registerUser,
  loginUser,
  verifyToken,
};