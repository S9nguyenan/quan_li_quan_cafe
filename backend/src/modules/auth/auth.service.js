import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import { httpError } from "../../utils/http-error.js";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

export const authService = {
  async login(payload) {
    const credentials = loginSchema.parse(payload);
    const user = await prisma.user.findUnique({ where: { username: credentials.username } });

    if (!user || !user.isActive) {
      throw httpError(401, "Tài khoản hoặc mật khẩu không đúng.");
    }

    const passwordValid = await bcrypt.compare(credentials.password, user.passwordHash);
    if (!passwordValid) {
      throw httpError(401, "Tài khoản hoặc mật khẩu không đúng.");
    }

    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role, fullName: user.fullName },
      env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return {
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role
      }
    };
  }
};
