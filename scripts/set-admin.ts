import { initAdmin } from "./firebase-admin";

/**
 * Grants portable role-based custom claim ('admin' | 'editor') to a Firebase Auth user.
 * Usage: npm run admin:grant -- admin@divyaprabhavani.in admin
 */
async function grantRole() {
  const email = process.argv[2];
  const role = (process.argv[3] || "admin") as "admin" | "editor";

  if (!email || !["admin", "editor"].includes(role)) {
    console.error("Usage: npm run admin:grant -- <user-email> [admin|editor]");
    process.exit(1);
  }

  const { auth } = initAdmin();
  const user = await auth.getUserByEmail(email);
  await auth.setCustomUserClaims(user.uid, { role });
  console.log(`Granted role="${role}" to ${email} (uid: ${user.uid}).`);
  console.log("Ask the user to sign out and sign back in to refresh their ID token.");
}

grantRole().catch((err) => {
  console.error("Failed to grant role:", err);
  process.exit(1);
});
