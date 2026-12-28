import api from "./axios";

export const GetAllRoom = () => {
    try {
        const rooms = api.get('/room/getrooms')
        return rooms;
    } catch (error) {
        console.log(error.message);
    }
}