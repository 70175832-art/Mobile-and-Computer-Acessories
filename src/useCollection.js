import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

// Live list of all documents in a Firestore collection
export default function useCollection(name) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    return onSnapshot(
      collection(db, name),
      (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => alert("Database error: " + err.code)
    );
  }, [name]);
  return items;
}
