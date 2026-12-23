import api from "../../api/axios.js";

const registerUser = async (userData) => {
    const response = await api.post("/users/register", userData);

    return response.data;
};

export { registerUser };