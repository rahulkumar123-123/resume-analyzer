import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { logoutUser } from "../api/auth";
import Button from "./ui/Button";

export default function Navbar() {
  const { accessToken, user, logout } = useAuthStore();
  const navigate = useNavigate();

  async function handleLogout() {
    await logoutUser();
    logout();
    navigate("/auth");
  }

  return (
    <nav className="border-b bg-white">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-primary">
          Resumind
        </Link>
        <div className="flex items-center gap-3">
          {accessToken ? (
            <>
              <span className="text-sm text-gray-500 hidden sm:inline">{user?.email}</span>
              <Link to="/upload">
                <Button>Upload Resume</Button>
              </Link>
              <Button variant="secondary" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <Link to="/auth">
              <Button>Sign in</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
