import axiosApi from "./axiosConfig";

export const get = async (url, config = {}) => {
    const res = await axiosApi.get(url, config);
    return res.data;
};

export const post = async (url, data, config = {}) => {
    const res = await axiosApi.post(url, data, config);
    return res.data;
};

export const put = async (url, data, config = {}) => {
    const res = await axiosApi.put(url, data, config);
    return res.data;
};

export const del = async (url, data = null, config = {}) => {
    const res = await axiosApi.delete(url, { ...config, data });
    return res.data;
};

// export async function get(url, config = {}) {
//     return await axiosApi
//         .get(url, { ...config })
//         .then((response) => response.data);
// };

// export async function post(url, data, config = {}) {
//     return axiosApi
//         .post(url, { ...data }, { ...config })
//         .then((response) => response.data);
// };

// export async function put(url, data, config = {}) {
//     return axiosApi
//         .put(url, { ...data }, { ...config })
//         .then((response) => response.data);
// };

// export async function del(url, config = {}) {
//     return await axiosApi
//         .delete(url, { ...config })
//         .then((response) => response.data);
// };
