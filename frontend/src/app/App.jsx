import {RouterProvider} from "react-router";
import { routes } from "./app.routes";
import { useAuth } from "../features/auth/hooks/useAuth.hook";
import "./App.css"

const App = () => {
  const { handleGetMe } = useAuth();
  return (
    <div>
      <RouterProvider router={routes} />
    </div>
  )
}

export default App