import { useState } from "react";
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signInWithPopup, GoogleAuthProvider,
} from "firebase/auth";
import { auth } from "../firebase";

export default function Login() {
  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function run(action) {
    setError("");
    try {
      await action();
    } catch (err) {
      setError("Login failed: " + err.code);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const fn = isNew ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
    run(() => fn(auth, email, password));
  }

  return (
    <div className="container py-5" style={{ maxWidth: 400 }}>
      <form className="panel" onSubmit={handleSubmit}>
        <h1 className="h4 mb-3">Accessories Shop Management</h1>
        {error && <div className="alert alert-danger">{error}</div>}
        <input className="form-control mb-2" type="email" placeholder="Email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="form-control mb-3" type="password" placeholder="Password (min 6)" minLength="6" required
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-primary w-100">{isNew ? "Register" : "Login"}</button>
        <button type="button" className="btn btn-outline-secondary w-100 mt-2"
          onClick={() => run(() => signInWithPopup(auth, new GoogleAuthProvider()))}>
          Sign in with Google
        </button>
        <button type="button" className="btn btn-link w-100" onClick={() => setIsNew(!isNew)}>
          {isNew ? "Already have an account? Login" : "Create new account"}
        </button>
      </form>
    </div>
  );
}
