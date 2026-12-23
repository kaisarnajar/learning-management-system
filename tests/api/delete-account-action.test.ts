import { beforeEach, describe, expect, it, vi } from "vitest";
import { hash } from "bcryptjs";
import { auth, signOut } from "@/services/auth";
import { prisma } from "@/utils/prisma";
import { deleteAccount } from "@/app/profile/delete-account/actions";
import { createUser, resetDb, runAction, sessionFor, SKIP_WITHOUT_DB } from "../helpers/db";

function signInAs(user: { id: string; email: string; name?: string | null }) {
  vi.mocked(auth).mockResolvedValue(sessionFor(user, "USER" as never) as never);
}

describe.skipIf(SKIP_WITHOUT_DB)("web profile: delete account", () => {
  beforeEach(async () => {
    await resetDb();
    vi.mocked(signOut).mockClear();
  });

  it("deletes the account, clears the session and sends the browser to the confirmation page", async () => {
    const user = await createUser({
      password: await hash("the-password-1", 4),
      fatherName: "Parent",
      address: "12 Main Street",
      whatsapp: "919876543210",
    });
    signInAs(user);
    const form = new FormData();
    form.set("password", "the-password-1");

    const { redirectedTo } = await runAction(() => deleteAccount({}, form));

    expect(redirectedTo).toBe("/login?deleted=1");
    expect(signOut).toHaveBeenCalledWith({ redirect: false });
    const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(row).toMatchObject({ name: "Deleted user", email: `deleted+${user.id}@invalid.local`, password: null });
    expect(row.deletedAt).not.toBeNull();
  });

  it("returns the password error without signing out", async () => {
    const user = await createUser({ password: await hash("the-password-1", 4) });
    signInAs(user);
    const form = new FormData();
    form.set("password", "wrong-password");

    const { redirectedTo, value } = await runAction(() => deleteAccount({}, form));

    expect(redirectedTo).toBeNull();
    expect(value).toEqual({ error: "The password is not correct." });
    expect(signOut).not.toHaveBeenCalled();
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).deletedAt).toBeNull();
  });

  it("refuses staff accounts before touching the account", async () => {
    const user = await createUser({ email: process.env.ADMIN_EMAIL, password: null });
    signInAs(user);

    const { value } = await runAction(() => deleteAccount({}, new FormData()));

    expect(value?.error).toContain("Staff accounts cannot be deleted");
    expect(signOut).not.toHaveBeenCalled();
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).deletedAt).toBeNull();
  });
});