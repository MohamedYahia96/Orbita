import prisma from "@/lib/prisma";
import {
  ensureDemoAccount,
  getCurrentSessionUser,
  publicUserSelect,
  type AuthenticatedUser,
} from "@/lib/auth";

/**
 * Login is switched off while the product is still being shaped: in development
 * every request acts as the local owner account.
 * Production builds always require a session. Set ORBITA_REQUIRE_AUTH=true to
 * get the same behaviour in development.
 */
export const isAuthDisabled =
  process.env.NODE_ENV !== "production" && process.env.ORBITA_REQUIRE_AUTH !== "true";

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
