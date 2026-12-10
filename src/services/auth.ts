import { STORAGE_KEYS } from '../app/storageKeys'

type Account = { name: string; email: string; passwordHash: string };

async function hashPassword(password: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(password),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function getAccounts(): Account[] {
  return JSON.parse(
    localStorage.getItem(STORAGE_KEYS.accounts) || "[]",
  ) as Account[];
}

export function getSignedInEmail() {
  return sessionStorage.getItem(STORAGE_KEYS.signedInUser);
}

export async function registerAccount(
  name: string,
  email: string,
  password: string,
) {
  const accounts = getAccounts();
  const normalizedEmail = email.trim().toLowerCase();
  if (accounts.some((account) => account.email === normalizedEmail)) {
    throw new Error(
      "An account with this email already exists. Please sign in.",
    );
  }
  accounts.push({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await hashPassword(password),
  });
  localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
}

export async function signIn(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const account = getAccounts().find((item) => item.email === normalizedEmail);
  if (!account || account.passwordHash !== (await hashPassword(password))) {
    throw new Error(
      "Email or password is incorrect. Register first if you do not have an account.",
    );
  }
  sessionStorage.setItem(STORAGE_KEYS.signedInUser, account.email);
}

export function signOut() {
  sessionStorage.removeItem(STORAGE_KEYS.signedInUser);
  sessionStorage.removeItem(STORAGE_KEYS.eligibilityResult);
}
