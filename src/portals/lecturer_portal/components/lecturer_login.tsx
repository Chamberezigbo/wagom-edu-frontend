import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import HomeLink from "../../../general/components/home_link";
import { loginSuccess } from "../../../auth/slice/auth.slice";
import { apiErrorMessage } from "../../../cms/api/cms.api";
import { useLoginMutation } from "../api/lecturer.api";

const field =
  "w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A34A] focus:border-transparent";

export default function LecturerLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { accessToken, lecturer } = await login({ email, password }).unwrap();
      dispatch(loginSuccess({ name: `${lecturer.title ?? ""} ${lecturer.name}`.trim(), role: "lecturer", token: accessToken }));
      navigate("/dashboard/my-courses");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Login failed. Please try again."));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 font-inter">
      <form onSubmit={submit} className="w-full max-w-md bg-white rounded-2xl shadow-md p-8 space-y-5">
        <div className="text-sm text-gray-500">
          <HomeLink />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-[#0B2545]">Lecturer Login</h1>
          <p className="text-gray-600 mt-1">Sign in to manage your courses.</p>
        </div>
        <input className={field} type="email" autoComplete="username" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input
          className={field}
          type="password"
          autoComplete="current-password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 rounded-lg bg-[#D4A34A] hover:bg-[#C09340] text-white font-semibold disabled:opacity-60 cursor-pointer"
        >
          {isLoading ? "Signing in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
