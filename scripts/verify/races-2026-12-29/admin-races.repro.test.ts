/**
 * 管理者の降格が重なると、admin が 0 人になること の再現
 *
 * 目的: 今の main（20b7e15）の動きを記録する。「不具合が起きていること」を確かめているので、直した後は落ちる。
 * 背景: 降格は「先に降格し、数えて、0 人なら戻す」（authController.ts:239-250）。数えた後に、
 *       読んだときの文書を save() でもう一度書く（:345-351）。数えてから save() までの間に、
 *       その人が admin に戻され、ほかの admin を降格すると、save() が最後の admin を降格する。
 * やり方: 要求 1 の save() だけを待たせ、その間に要求 2・3 を終わらせる。偶然の順序には頼らない。
 */
import type { Express } from "express";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import AdminUser from "../../models/AdminUser.js";
import {
  DB_STARTUP_TIMEOUT_MS,
  connectTestDb,
  disconnectTestDb,
} from "../db/realMongo.js";
import {
  FIRST_ADMIN,
  TEST_ENV,
  api,
  clearDb,
  login,
  loginAsFirstAdmin,
  setTestEnv,
} from "./helpers.js";

setTestEnv();
const { default: app } = (await import("../../app.js")) as { default: Express };

beforeAll(connectTestDb, DB_STARTUP_TIMEOUT_MS);
afterAll(disconnectTestDb);
beforeEach(clearDb);
afterEach(() => vi.restoreAllMocks());
// ほかの検査と CPU を分け合うと、ログイン（bcrypt）だけで数秒かかることがある
vi.setConfig({ testTimeout: 60_000 });

const deferred = () => {
  let resolve: () => void = () => {};
  const promise = new Promise<void>((r) => {
    resolve = r;
  });
  return { promise, resolve };
};

const SECOND = {
  name: "運営 次郎",
  email: "jiro@example.com",
  password: "another correct horse battery",
};

it("降格の save() の前に、その人が admin に戻されてほかの admin を降格すると、admin が 0 人になる", async () => {
  const authFirst = await loginAsFirstAdmin(app);
  const created = await (await api(app))
    .post("/api/auth/users")
    .set("Authorization", authFirst)
    .send({ ...SECOND, role: "admin" })
    .expect(201);
  const secondId = String(created.body.user.id);
  const authSecond = await login(app, SECOND.email, SECOND.password);
  const first = await AdminUser.findOne({ email: FIRST_ADMIN.email }).orFail();
  const firstId = String(first._id);

  const putUser = async (auth: string, id: string, body: object) =>
    (await api(app))
      .put(`/api/auth/users/${id}`)
      .set("Authorization", auth)
      .send(body);

  // 2 人目の文書の、最初の save() だけを待たせる
  const reached = deferred();
  const gate = deferred();
  const originalSave = AdminUser.prototype.save;
  let heldOnce = false;
  vi.spyOn(AdminUser.prototype, "save").mockImplementation(async function (
    this: InstanceType<typeof AdminUser>,
    ...args: unknown[]
  ) {
    if (!heldOnce && String(this._id) === secondId) {
      heldOnce = true;
      reached.resolve();
      await gate.promise;
    }
    return originalSave.apply(this, args as never);
  } as never);

  // 要求 1（1 人目）: 2 人目を editor に降格する。降格して数え（admin は 1 人）、save() の手前で待つ
  const demoteSecond = putUser(authFirst, secondId, {
    name: SECOND.name,
    email: SECOND.email,
    role: "editor",
  });
  await reached.promise;
  expect(await AdminUser.countDocuments({ role: "admin" })).toBe(1);

  // 要求 2（1 人目）: 2 人目を admin に戻す
  const promote = await putUser(authFirst, secondId, {
    name: SECOND.name,
    email: SECOND.email,
    role: "admin",
  });
  expect(promote.status).toBe(200);

  // 要求 3（2 人目）: 1 人目を editor に降格する。数えると admin は 2 人目が 1 人いるので通る
  const demoteFirst = await putUser(authSecond, firstId, {
    name: FIRST_ADMIN.name,
    email: FIRST_ADMIN.email,
    role: "editor",
  });
  expect(demoteFirst.status).toBe(200);
  expect(await AdminUser.countDocuments({ role: "admin" })).toBe(1);

  // 要求 1 の save() が、数え直さずに 2 人目を editor にする
  gate.resolve();
  expect((await demoteSecond).status).toBe(200);

  // 3 つとも 200 を返し、admin が 0 人になった
  expect(await AdminUser.countDocuments({ role: "admin" })).toBe(0);
  // 誰も管理者の一覧を読めない
  await (await api(app))
    .get("/api/auth/users")
    .set("Authorization", authFirst)
    .expect(403);
  await (await api(app))
    .get("/api/auth/users")
    .set("Authorization", authSecond)
    .expect(403);
  // 最初の管理者の作成も、アカウントが残っているので断られる（DB を直接直すしかない）
  await (await api(app))
    .post("/api/auth/initialize")
    .set("x-admin-bootstrap-token", TEST_ENV.ADMIN_BOOTSTRAP_TOKEN)
    .send({ name: "新しい運営", email: "new@example.com", password: "x".repeat(20) })
    .expect(403);
});
