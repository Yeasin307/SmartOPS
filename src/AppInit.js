import { useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { setMsal } from "./utils/msalStore";
import { get } from "./utils/httpHelper";
import { loginRequest, graphConfig } from "./utils/authConfig";
import useAuth from "./hooks/useAuth";

const AppInit = () => {
    const { instance, accounts } = useMsal();
    const { setToken, setGraphData } = useAuth();

    const fetchToken = async () => {
        try {
            const res = await instance.acquireTokenSilent({
                ...loginRequest,
                account: accounts[0],
            });
            return res.accessToken;
        } catch (err) {
            instance.acquireTokenRedirect({
                ...loginRequest,
                account: accounts[0],
            });
            return null;
        }
    };

    useEffect(() => {
        if (!instance || !accounts || accounts.length === 0) return;

        setMsal(instance, accounts);

        (async () => {
            const token = await fetchToken();
            if (!token) return;
            setToken(token);

            try {
                const graphData = await get(graphConfig.graphMeEndpoint);
                setGraphData(graphData);

                // const photoRes = await get(graphConfig.graphPhotoEndpoint);
                // console.log(photoRes);
            } catch (err) {
                console.error("Graph API failed:", err.message);
            }
        })();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accounts, instance]);

    return null;

};

export default AppInit;