import { AppError, call } from "./app.ts";
import { githubApi, onDotcom } from "./host.ts";
import { readToken } from "./read.ts";

/**
 * The numeric id of a GitHub user. github.com is read without authentication; a GitHub Enterprise Cloud tenant answers no
 * unauthenticated API request, so there the read identity's token goes along. Null when there is no such user; throws when GitHub
 * can't answer or a tenant's token is missing.
 */
export async function githubUserId(login: string, base: string = githubApi(), tenantToken: () => Promise<string | null> = readToken): Promise<number | null> {
  const tenant = !onDotcom();
  const token = tenant ? await tenantToken() : null;
  if (tenant && !token) throw new AppError("no GitHub token to look up a user of the tenant with");
  try {
    const j = (await call(base, `/users/${encodeURIComponent(login)}`, token)) as { id?: unknown; type?: unknown };
    if (typeof j.id !== "number") throw new AppError("GitHub gave no user id");
    return j.id;
  } catch (e) {
    if (e instanceof AppError && e.status === 404) return null;
    throw e;
  }
}
