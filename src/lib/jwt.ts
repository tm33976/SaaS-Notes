// src/lib/jwt.ts
import jwt from 'jsonwebtoken';

interface UserPayload {
  userId: string;
  tenantId: string;
  role: string;
}

export const signToken = (payload: UserPayload) => {
  return jwt.sign(payload, process.env.JWT_SECRET!, {
    expiresIn: '1d', // Token expires in one day
  });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET!) as UserPayload;
};