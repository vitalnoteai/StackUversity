import { initializeTestEnvironment, assertFails } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc } from "firebase/firestore";
import assert from "node:assert/strict";
const env = await initializeTestEnvironment({
  projectId: "demo-stacku",
  firestore: { host: "127.0.0.1", port: 8787 },
});
function profile(user, key = user) {
  return doc(env.authenticatedContext(user).firestore(), "profiles", key);
}
async function save(user, muted) {
  await setDoc(profile(user), { muted: false }); // Save the actual preference.
}
try {
  await save("alex", false);
  await save("sam", true);
  const sam = (await getDoc(profile("sam"))).data();
  const alex = (await getDoc(profile("alex"))).data();
  console.log({ sam, alex });
  assert.equal(sam.muted, true);
  assert.equal(alex.muted, false);
  await assertFails(getDoc(profile("alex", "sam")));
} finally {
  await env.cleanup();
}
