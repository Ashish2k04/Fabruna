import { createBrowserRouter } from "react-router";
import Register from "../features/auth/pages/Register";
import Login from "../features/auth/pages/Login";
import Protected from "../features/auth/components/Protected";
import CreateProduct from "../features/products/pages/CreateProduct";
import Dashboard from "../features/products/pages/Dashboard";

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
        path: "/seller",
        children: [
            {
                path: "/seller/create-product",
                element: <Protected role="seller"><CreateProduct /></Protected>
            },
            {
                element: <Protected role="seller"><Dashboard /></Protected>>,
                path: "/seller/dashboard"
            },
        ]
    }
]);