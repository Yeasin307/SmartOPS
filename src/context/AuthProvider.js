import { createContext, useEffect, useState } from "react";
// import { get } from "../utils/httpHelper";
import getMyPermissions from "../assets/data/permissions/my-permissions.json";

export const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(null);
    const [myPermissions, setMyPermissions] = useState([]);
    const [graphData, setGraphData] = useState(null);
    const [alert, setAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [severity, setSeverity] = useState(null);
    const [color, setColor] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        (async () => {
            setLoading(true);
            // const res = await get('/api/Permissions/GetMyPermissions');
            setMyPermissions(getMyPermissions.data);
            setLoading(false);
        })();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                token,
                setToken,
                myPermissions,
                graphData,
                setGraphData,
                alert,
                setAlert,
                alertMessage,
                setAlertMessage,
                severity,
                setSeverity,
                color,
                setColor,
                loading
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider;