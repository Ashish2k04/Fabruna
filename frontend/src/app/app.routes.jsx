import {createBrowserRouter} from "react-router";
import Register from "../features/auth/pages/Register";
import Login from "../features/auth/pages/Login";
import Protected from "../features/auth/components/Protected";
import CreateProduct from "../features/products/pages/CreateProduct";

export const routes = createBrowserRouter([
    {
        element: <Protected><h1>Welcome to the App</h1></Protected>,
        path: "/"
    },
    {
        element: <Register />,
        path: "/register"
    },
    {
        element: <Login />,
        path: "/login"
    },
    {
        element: <h1>Welcome to the Dashboard</h1>,
        path: "/dashboard"
    },
    {
        element: <CreateProduct />,
        path: "/seller/create-product"
    }
]);