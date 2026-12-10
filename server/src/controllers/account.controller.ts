import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { handle, HttpError } from "../lib/http";
import { userId } from "../middleware/auth.middleware";
import { deleteFile } from "../services/storage.service";
import { getUsage } from "../services/usage.service";
import { newPassword, publicUser, startSession } from "./auth.controller";

async function currentUser(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new HttpError(401, "This account no longer exists.");
  return user;
}

export const getAccount = handle(async (req, res) => {
  const user = await currentUser(userId(req));
  res.json({ user: publicUser(user), usage: await getUsage(user.id) });
});

export const updateProfile = handle(async (req, res) => {
  const { name } = z.object({ name: z.string().trim().min(1, "Enter your name.").max(80) }).parse(req.body);
  const user = await prisma.user.update({ where: { id: userId(req) }, data: { name } });
  res.json({ user: publicUser(user) });
});

export const changePassword = handle(async (req, res) => {
  const data = z.object({ currentPassword: z.string().optional(), password: newPassword }).parse(req.body);
  const user = await currentUser(userId(req));
  if (user.passwordHash && !(await bcrypt.compare(data.currentPassword || "", user.passwordHash))) {
    throw new HttpError(400, "Your current password is wrong.");
  }
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(data.password, 12), tokenVersion: { increment: 1 } },
  });
  // Signs out other devices and keeps this one signed in.
  startSession(res, updated);
});

export const deleteAccount = handle(async (req, res) => {
  const id = userId(req);
  const resumes = await prisma.resume.findMany({ where: { userId: id } });
  for (const r of resumes) {
    await deleteFile(r.fileKey);
    if (r.imageKey) await deleteFile(r.imageKey);
  }
  await prisma.user.delete({ where: { id } });
  res.clearCookie("refreshToken", { path: "/api/auth" });
  res.status(204).send();
});
