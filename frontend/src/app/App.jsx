import {RouterProvider} from "react-router";
import { routes } from "./app.routes";
import { useAuth } from "../features/auth/hooks/useAuth.hook";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import "./App.css"

const App = () => {
  const { handleGetMe } = useAuth();
  const user = useSelector(state=>state?.auth?.user);

  useEffect(()=>{
    handleGetMe();
  },[])

  console.log("Current User:", user);

  return (
    <div>
      <RouterProvider router={routes} />
    </div>
  )
}

export default App