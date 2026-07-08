import { useAuthContext } from "../context/AuthContext";

// Thin wrapper so components can `import { useAuth } from "../hooks/useAuth"`
// instead of reaching into context directly — keeps import paths consistent
// with the other custom hooks in this folder.
export const useAuth = () => useAuthContext();
