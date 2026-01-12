import axios from "axios";
import { getMsal } from "./msalStore";
import { loginRequest } from "./authConfig";

const axiosApi = axios.create({
    baseURL: process.env.REACT_APP_BACKEND_API,
});

axiosApi.interceptors.request.use(async (config) => {
    const { instance, accounts } = getMsal();
    try {
        const res = await instance.acquireTokenSilent({
            ...loginRequest,
            account: accounts[0],
        });

        config.headers.Authorization = `Bearer ${res.accessToken}`;
        return config;
    } catch (error) {
        instance.acquireTokenRedirect({
            ...loginRequest,
            account: accounts[0],
        });
        return Promise.reject(error);
    }
});

axiosApi.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(error)
);

export default axiosApi;