import RoomModel from "../models/RoomModel.js"


export const GetAllRoom = async (req, res) => {
    try {
        const rooms = await RoomModel.find()
        return res.json({ message: 'fetched all rooms successfully', rooms })
    } catch (error) {
        return res.json(error)
    }
}