import api from "../../api/axios.js";

const registerUser = async (userData) => {
    const response = await api.post("/users/register", userData);

    return response.data;
};


const loginUser = async (userData) => {
    const response = await api.post("/users/login", userData);
    return response.data;
};

const getCurrentUser = async () => {
    const response = await api.get("/users/current-user");
    return response.data;
};

const logoutUser = async () => {
    const response = await api.post("/users/logout");
    return response.data;
};


export { registerUser, loginUser, getCurrentUser, logoutUser };