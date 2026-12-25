/**
 * Login is switched off while the product is still being shaped: in development
 * every request acts as the local owner account.
 * Production builds always require a session. Set ORBITA_REQUIRE_AUTH=true to
 * get the same behaviour in development.
 *
 * Kept free of imports so both the proxy and server code can use it.
 */
export const isAuthDisabled =
  process.env.NODE_ENV !== "production" && process.env.ORBITA_REQUIRE_AUTH !== "true";
