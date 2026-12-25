import prisma from "@/lib/prisma";
import {
  ensureDemoAccount,
  getCurrentSessionUser,
  publicUserSelect,
  type AuthenticatedUser,
} from "@/lib/auth";
import { isAuthDisabled } from "@/lib/auth-mode";

async function getLocalOwner(): Promise<AuthenticatedUser> {
  const findOwner = () =>
    prisma.user.findFirst({
      orderBy: { createdAt: "asc" },
      select: publicUserSelect,
    });

  const owner = await findOwner();
  if (owner) {
    return owner;
  }

  // Empty database: create an account to own the local data.
  await ensureDemoAccount();
  return (await findOwner()) as AuthenticatedUser;
}

/** The user this request acts as, or null when nobody is signed in. */
export async function findCurrentUser() {
  return isAuthDisabled ? getLocalOwner() : getCurrentSessionUser();
}

/** Same as findCurrentUser, but refuses to continue without a user. */
export async function getCurrentUser() {
  const user = await findCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}
