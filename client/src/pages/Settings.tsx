import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword, deleteAccount, updateName } from "../api/account";
import { errorMessage } from "../api/client";
import { useAuthStore } from "../store/authStore";
import { ErrorNote } from "../components/State";

export default function Settings() {
  const { user, setUser, setSession } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [currentPassword, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function act(action: () => Promise<unknown>, done: string) {
    setNotice("");
    setError("");
    try {
      await action();
      setNotice(done);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const saveName = (e: FormEvent) => {
    e.preventDefault();
    void act(async () => setUser((await updateName(name)).user), "Name saved.");
  };

  const savePassword = (e: FormEvent) => {
    e.preventDefault();
    void act(async () => {
      setSession(await changePassword({ currentPassword, password }));
      setCurrent("");
      setPassword("");
    }, "Password saved.");
  };

  const remove = () => {
    if (!window.confirm("Delete your account, every resume and every report? This cannot be undone.")) return;
    void act(async () => {
      await deleteAccount();
      setSession(null);
      navigate("/");
    }, "Account deleted.");
  };

  if (!user) return null;

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="title">settings</h1>
      <p aria-live="polite" className="font-semibold text-amber">{notice}</p>
      <ErrorNote message={error} />

      <form onSubmit={saveName} className="space-y-4 border-t border-line pt-6">
        <h2 className="text-2xl">Profile</h2>
        <p className="text-muted">{user.email}{user.hasGoogle && ", connected to Google"}</p>
        <label className="block text-sm text-muted">Name
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
        </label>
        <button className="btn-primary">Save name</button>
      </form>

      <form onSubmit={savePassword} className="space-y-4 border-t border-line pt-6">
        <h2 className="text-2xl">{user.hasPassword ? "Change password" : "Set a password"}</h2>
        {user.hasPassword && (
          <label className="block text-sm text-muted">Current password
            <input className="field" type="password" autoComplete="current-password" required
              value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
          </label>
        )}
        <label className="block text-sm text-muted">New password
          <input className="field" type="password" autoComplete="new-password" required minLength={8}
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button className="btn-primary">Save password</button>
      </form>

      <div className="space-y-4 border-t border-line pt-6">
        <h2 className="text-2xl">Delete account</h2>
        <p className="text-muted">Removes your account, files and reports permanently.</p>
        <button className="btn-secondary" onClick={remove}>Delete my account</button>
      </div>
    </div>
  );
}
