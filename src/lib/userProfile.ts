import { db } from "./firebase";
import { doc, getDoc, setDoc, Firestore } from "firebase/firestore";
import type { UserProfile } from "@/types";

function profileRef(uid: string) {
  return doc(db as Firestore, "users", uid);
}

export async function loadProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(profileRef(uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function saveProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  await setDoc(profileRef(uid), data, { merge: true });
}
