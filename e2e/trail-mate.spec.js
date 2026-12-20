import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

function uniqueAccount() {
  return {
    firstName: "Playwright",
    lastName: "Tester",
    email: `playwright-${randomUUID()}@example.com`,
    password: "trailmate-playwright-test",
  };
}

test("browser: account signup, profile update, place create/edit/delete, and logout", async ({ page }) => {
  const account = uniqueAccount();

  await page.goto("/signup");
  await page.locator("#first-name").fill(account.firstName);
  await page.locator("#last-name").fill(account.lastName);
  await page.locator("#email").fill(account.email);
  await page.locator("#password").fill(account.password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/login$/);

  // Duplicate registration and invalid credentials should show errors.
  await page.goto("/signup");
  await page.locator("#first-name").fill(account.firstName);
  await page.locator("#last-name").fill(account.lastName);
  await page.locator("#email").fill(account.email);
  await page.locator("#password").fill(account.password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("alert").first()).toContainText("An account with that email already exists.");

  await page.goto("/login");
  await page.locator("#email").fill(account.email);
  await page.locator("#password").fill("incorrect-password");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("alert").first()).toContainText("Email or password is incorrect.");

  await page.locator("#email").fill(account.email);
  await page.locator("#password").fill(account.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/settings");
  await page.locator("#first-name").fill("Updated First Name");
  await page.locator("#last-name").fill("Updated Last Name");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.locator("#first-name")).toHaveValue("Updated First Name");
  await expect(page.locator("#last-name")).toHaveValue("Updated Last Name");

  await page.goto("/dashboard");
  await page.locator("#place-name").fill("Playwright waterfall walk");
  await page.locator("#place-category").fill("Waterfall");
  await page.locator("#place-description").fill("Created by the end-to-end test.");
  await page.getByRole("button", { name: "Add place" }).click();

  let placeCard = page.locator("article.box").filter({ hasText: "Playwright waterfall walk" });
  await expect(placeCard).toContainText("Waterfall");
  await placeCard.getByRole("link", { name: "View place" }).click();
  await expect(page.getByRole("heading", { name: "Playwright waterfall walk" })).toBeVisible();
  await expect(page.getByText("Category: Waterfall")).toBeVisible();

  await page.getByRole("link", { name: "Edit place" }).click();
  await page.locator("#place-name").fill("Updated waterfall walk");
  await page.locator("#place-category").fill("Hiking");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: "Updated waterfall walk" })).toBeVisible();
  await expect(page.getByText("Category: Hiking")).toBeVisible();

  await page.goto("/dashboard");
  placeCard = page.locator("article.box").filter({ hasText: "Updated waterfall walk" });
  await placeCard.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("You have not added a place yet")).toBeVisible();

  await page.locator("#logout").click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});

test("SvelteKit: signup, create a trail, logout, and log back in through the Hapi API", async ({ page }) => {
  const account = uniqueAccount();
  const frontend = "http://127.0.0.1:5173";

  await page.goto(`${frontend}/signup`, { waitUntil: "networkidle" });
  await page.locator("#first-name").fill(account.firstName);
  await page.locator("#last-name").fill(account.lastName);
  await page.locator("#email").fill(account.email);
  await page.locator("#password").fill(account.password);
  await page.getByRole("button", { name: "Sign Up" }).click();
  await expect(page).toHaveURL(`${frontend}/Trail`);

  await page.locator("#trail-name").fill("SvelteKit integration test trail");
  await page.locator("#trail-description").fill("Created through the SvelteKit form and Hapi API.");
  await page.locator("#trail-category").fill("Coastal walk");
  await page.getByRole("button", { name: "Add trail" }).click();
  await expect(page.getByText("Trail added successfully.")).toBeVisible();

  await page.goto(`${frontend}/Logout`);
  await expect(page).toHaveURL(`${frontend}/`);
  await page.goto(`${frontend}/login`, { waitUntil: "networkidle" });
  await page.locator("#email").fill(account.email);
  await page.locator("#password").fill(account.password);
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page).toHaveURL(`${frontend}/Trail`);

  await page.locator("#trail-name").fill("SvelteKit trail after login");
  await page.locator("#trail-category").fill("Hiking");
  await page.getByRole("button", { name: "Add trail" }).click();
  await expect(page.getByText("Trail added successfully.")).toBeVisible();
});

test("API: signup, login, profile read/update, and protected routes", async ({ request }) => {
  const account = uniqueAccount();
  const signup = await request.post("/api/users", { data: account });
  expect(signup.status()).toBe(201);
  expect((await signup.json()).token).toBeTruthy();

  const duplicateSignup = await request.post("/api/users", { data: account });
  expect(duplicateSignup.status()).toBe(409);

  const invalidLogin = await request.post("/api/users/authenticate", {
    data: { email: account.email, password: "incorrect-password" },
  });
  expect(invalidLogin.status()).toBe(401);

  const login = await request.post("/api/users/authenticate", {
    data: { email: account.email, password: account.password },
  });
  expect(login.status()).toBe(200);
  const { token, user } = await login.json();
  expect(user.email).toBe(account.email);
  expect(user.password).toBeUndefined();

  const unauthorized = await request.get("/api/users/me");
  expect(unauthorized.status()).toBe(401);

  const preflight = await request.fetch("/api/places", {
    method: "OPTIONS",
    headers: {
      Origin: "http://127.0.0.1:5173",
      "Access-Control-Request-Method": "GET",
      "Access-Control-Request-Headers": "authorization",
    },
  });
  expect(preflight.headers()["access-control-allow-origin"]).toBe("http://127.0.0.1:5173");
  const headers = { Authorization: `Bearer ${token}` };

  const currentUser = await request.get("/api/users/me", { headers });
  expect(currentUser.status()).toBe(200);
  expect((await currentUser.json()).email).toBe(account.email);

  const updatedUser = await request.put("/api/users/me", {
    headers,
    data: { firstName: "Updated API Name" },
  });
  expect(updatedUser.status()).toBe(200);
  expect((await updatedUser.json()).firstName).toBe("Updated API Name");
});

test("API: place create/read/update/delete and owner isolation", async ({ request }) => {
  const owner = uniqueAccount();
  const ownerSignup = await request.post("/api/users", { data: owner });
  expect(ownerSignup.status()).toBe(201);
  const ownerLogin = await request.post("/api/users/authenticate", {
    data: { email: owner.email, password: owner.password },
  });
  const ownerToken = (await ownerLogin.json()).token;
  const ownerHeaders = { Authorization: `Bearer ${ownerToken}` };

  const created = await request.post("/api/places", {
    headers: ownerHeaders,
    data: {
      name: "API coastal path",
      description: "Test route",
      category: "Coastal walk",
      difficulty: "Easy",
      distanceKm: 4.2,
      latitude: 53.2,
      longitude: -6.1,
    },
  });
  expect(created.status()).toBe(201);
  const place = await created.json();
  expect(place.category).toBe("Coastal walk");

  const list = await request.get("/api/places", { headers: ownerHeaders });
  expect(list.status()).toBe(200);
  expect((await list.json()).map(({ _id }) => _id)).toContain(place._id);

  const detail = await request.get(`/api/places/${place._id}`, { headers: ownerHeaders });
  expect(detail.status()).toBe(200);
  expect((await detail.json()).name).toBe("API coastal path");

  const jsonView = await request.get(`/api/places/${place._id}.json`, { headers: ownerHeaders });
  expect(jsonView.status()).toBe(200);
  expect((await jsonView.json()).category).toBe("Coastal walk");

  const updated = await request.put(`/api/places/${place._id}`, {
    headers: ownerHeaders,
    data: { category: "Viewpoint", name: "Updated coastal path" },
  });
  expect(updated.status()).toBe(200);
  expect((await updated.json()).category).toBe("Viewpoint");

  const otherUser = uniqueAccount();
  const otherSignup = await request.post("/api/users", { data: otherUser });
  expect(otherSignup.status()).toBe(201);
  const otherLogin = await request.post("/api/users/authenticate", {
    data: { email: otherUser.email, password: otherUser.password },
  });
  const otherHeaders = { Authorization: `Bearer ${(await otherLogin.json()).token}` };
  expect((await request.get(`/api/places/${place._id}`, { headers: otherHeaders })).status()).toBe(404);
  expect((await request.delete(`/api/places/${place._id}`, { headers: otherHeaders })).status()).toBe(404);

  const deleted = await request.delete(`/api/places/${place._id}`, { headers: ownerHeaders });
  expect(deleted.status()).toBe(204);
  expect((await request.get(`/api/places/${place._id}`, { headers: ownerHeaders })).status()).toBe(404);
  expect((await request.get("/api/places", { headers: ownerHeaders })).json()).resolves.toEqual([]);
});
