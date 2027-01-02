import { expect, test } from "@playwright/test";
import { alertWith, OWNER, submitLogin } from "./helpers";

// ログインの通しのテスト（要件 F-51・F-61・F-62・N-25）

test("ログインしていないと、ログイン画面に移り、開こうとした画面の URL を覚える", async ({
  page,
}) => {
  await page.goto("/?q=test");

  await expect(page).toHaveURL("/login?next=%2F%3Fq%3Dtest");
  await expect(page.getByRole("heading", { name: "Recipe Box" })).toBeVisible();
  await expect(page.getByLabel("ログイン状態を保持する")).toBeChecked();
});

test("画面に、守りのヘッダーを付ける", async ({ page }) => {
  const response = await page.goto("/login");

  const headers = response?.headers() ?? {};
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});

test("ログインすると、開こうとした画面に戻る", async ({ page }) => {
  await page.goto("/?q=test");

  await submitLogin(page, OWNER.email, OWNER.password);

  await expect(page).toHaveURL("/?q=test");
});

test("画面が動き出す前に入力しても値は消えず、動き出すまでは送れない", async ({
  page,
}) => {
  // 画面を動かす JavaScript の読み込みを遅らせて、動きの遅い端末と同じ状態にする
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/_next/static/**/*.js", async (route) => {
    await gate;
    await route.continue();
  });

  await page.goto("/login", { waitUntil: "commit" });
  await page.getByLabel("メールアドレス").fill(OWNER.email);
  await page.getByLabel("パスワード").fill(OWNER.password);

  const button = page.getByRole("button", { name: "ログイン" });
  await expect(button).toBeDisabled();

  release();
  await expect(button).toBeEnabled();
  await expect(page.getByLabel("メールアドレス")).toHaveValue(OWNER.email);
  await button.click();

  await expect(page).toHaveURL("/");
});

test("ログイン中は再読み込みしてもログインしたままで、ログイン画面を開くと一覧へ移る", async ({
  page,
}) => {
  await page.goto("/login");
  await submitLogin(page, OWNER.email, OWNER.password);
  await expect(page).toHaveURL("/");

  await page.reload();
  await expect(page).toHaveURL("/");

  await page.goto("/login");
  await expect(page).toHaveURL("/");
});

test("間違っていたら、どちらが違うかを教えず、ログイン画面のまま", async ({
  page,
  browserName,
}) => {
  // 回数制限にかからないよう、毎回違うメールアドレスにする
  const email = `wrong-${browserName}-${Date.now()}@example.com`;
  await page.goto("/login");

  await submitLogin(page, email, "wrong-password");

  await expect(
    alertWith(page, "メールアドレスかパスワードが違います"),
  ).toBeVisible();
  await expect(page).toHaveURL("/login");
});

test("空のまま送ると、項目のすぐ下に日本語で出す", async ({ page }) => {
  await page.goto("/login");

  await page.getByRole("button", { name: "ログイン" }).click();

  await expect(alertWith(page, "入力に誤りがあります")).toBeVisible();
  await expect(
    page.getByText("メールアドレスを入力してください"),
  ).toBeVisible();
  await expect(page.getByText("パスワードを入力してください")).toBeVisible();
});

for (const next of ["https://evil.example/", "/.//evil.example"]) {
  test(`戻り先に外のサイトを指定されても、外へ移らない：${next}`, async ({
    page,
  }) => {
    await page.goto(`/login?next=${encodeURIComponent(next)}`);

    await submitLogin(page, OWNER.email, OWNER.password);

    await expect(page).toHaveURL("/");
  });
}

test("ログインしていないと、API は 401 を返す", async ({ request }) => {
  const response = await request.get("/api/me", {
    headers: { Accept: "application/json" },
  });

  expect(response.status()).toBe(401);
  expect(await response.json()).toEqual({ message: "ログインしてください" });
});

test("合言葉（CSRF）なしのログインは 419 で断る", async ({
  request,
  baseURL,
}) => {
  const response = await request.post("/api/login", {
    headers: { Accept: "application/json", Referer: `${baseURL}/login` },
    data: { email: OWNER.email, password: OWNER.password },
  });

  expect(response.status()).toBe(419);
});
