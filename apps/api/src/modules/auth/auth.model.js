import { query } from "../../config/db.js";
import bcrypt from "bcryptjs";
import { env } from "../../config/env.js";

export const UserModel = {
  async findByEmail(email) {
    const res = await query(
      "SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE email = $1 LIMIT 1;",
      [email.toLowerCase().trim()]
    );
    return res.rows[0] || null;
  },

  async findById(id) {
    const res = await query(
      "SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1 LIMIT 1;",
      [id]
    );
    return res.rows[0] || null;
  },

  async create({ name, email, password, role = "passenger" }) {
    const hashedPassword = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
    const res = await query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at;`,
      [name.trim(), email.toLowerCase().trim(), hashedPassword, role]
    );
    return res.rows[0];
  },

  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  },
};

export default UserModel;
