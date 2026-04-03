import { db } from "./firebase";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  Firestore,
} from "firebase/firestore";
import type { Trip } from "@/types";

function tripsRef(uid: string) {
  return collection(db as Firestore, "users", uid, "trips");
}

export async function loadTrips(uid: string): Promise<Trip[]> {
  const q = query(tripsRef(uid), orderBy("createdAt", "asc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => d.data() as Trip);
}

// Firestore rejects undefined values — strip them recursively before saving
function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export async function saveTrip(uid: string, trip: Trip): Promise<void> {
  const ref = doc(db as Firestore, "users", uid, "trips", trip.id);
  await setDoc(ref, stripUndefined(trip));
}

export async function removeTrip(uid: string, tripId: string): Promise<void> {
  const ref = doc(db as Firestore, "users", uid, "trips", tripId);
  await deleteDoc(ref);
}
