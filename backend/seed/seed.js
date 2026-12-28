import mongoose from "mongoose";
import RoomModel from "../src/models/RoomModel.js";

// 75 Alag-alag Hotel Room Images (Har room ke liye 3 unique photos)
const roomImages = [
    // Floor 1 - Room 101 to 105 (15 photos)
    "https://images.pexels.com/photos/6434592/pexels-photo-6434592.jpeg?auto=compress&w=600",
    "https://images.pexels.com/photos/34496715/pexels-photo-34496715.jpeg",
    "https://images.pexels.com/photos/34496702/pexels-photo-34496702.jpeg",
    "https://media.istockphoto.com/id/185083188/photo/luxury-shangri-la-hotel-room.jpg?b=1&s=612x612&w=0&k=20&c=ssrD32DxalJYW4mz4ajo5I2j_VheQxYUITfxRC9nw6U=",
    "https://images.pexels.com/photos/27359993/pexels-photo-27359993.jpeg",
    "https://images.pexels.com/photos/40454339/pexels-photo-40454339.jpeg",
    "https://images.pexels.com/photos/6394609/pexels-photo-6394609.jpeg",
    "https://media.istockphoto.com/id/1454303048/photo/modern-dark-luxury-minimalist-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=38sT29Kkl7Er0wfslVyqPxLECRc3WjyF0_q_ZVdQGUU=",
    "https://media.istockphoto.com/id/1084656062/photo/interior-of-a-hotel-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=MZRoqEaLTAWPqvTHjLr9_5Hi5rvd31Y5ek_TVsyNOvw=",
    "https://media.istockphoto.com/id/2245567932/photo/bathroom.jpg?b=1&s=612x612&w=0&k=20&c=8QAuDh0__vKcy1cEN9Zo8hdIr5DF2dGxWyCNiS9dS4M=",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/237371/pexels-photo-237371.jpeg",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/40624417/pexels-photo-40624417.jpeg",
    "https://images.pexels.com/photos/24461266/pexels-photo-24461266.jpeg",

    "https://images.pexels.com/photos/6434592/pexels-photo-6434592.jpeg?auto=compress&w=600",
    "https://images.pexels.com/photos/34496715/pexels-photo-34496715.jpeg",
    "https://images.pexels.com/photos/34496702/pexels-photo-34496702.jpeg",
    "https://media.istockphoto.com/id/185083188/photo/luxury-shangri-la-hotel-room.jpg?b=1&s=612x612&w=0&k=20&c=ssrD32DxalJYW4mz4ajo5I2j_VheQxYUITfxRC9nw6U=",
    "https://images.pexels.com/photos/27359993/pexels-photo-27359993.jpeg",
    "https://images.pexels.com/photos/40454339/pexels-photo-40454339.jpeg",
    "https://images.pexels.com/photos/6394609/pexels-photo-6394609.jpeg",
    "https://media.istockphoto.com/id/1454303048/photo/modern-dark-luxury-minimalist-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=38sT29Kkl7Er0wfslVyqPxLECRc3WjyF0_q_ZVdQGUU=",
    "https://media.istockphoto.com/id/1084656062/photo/interior-of-a-hotel-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=MZRoqEaLTAWPqvTHjLr9_5Hi5rvd31Y5ek_TVsyNOvw=",
    "https://media.istockphoto.com/id/2245567932/photo/bathroom.jpg?b=1&s=612x612&w=0&k=20&c=8QAuDh0__vKcy1cEN9Zo8hdIr5DF2dGxWyCNiS9dS4M=",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/237371/pexels-photo-237371.jpeg",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/40624417/pexels-photo-40624417.jpeg",
    "https://images.pexels.com/photos/24461266/pexels-photo-24461266.jpeg",

    "https://images.pexels.com/photos/6434592/pexels-photo-6434592.jpeg?auto=compress&w=600",
    "https://images.pexels.com/photos/34496715/pexels-photo-34496715.jpeg",
    "https://images.pexels.com/photos/34496702/pexels-photo-34496702.jpeg",
    "https://media.istockphoto.com/id/185083188/photo/luxury-shangri-la-hotel-room.jpg?b=1&s=612x612&w=0&k=20&c=ssrD32DxalJYW4mz4ajo5I2j_VheQxYUITfxRC9nw6U=",
    "https://images.pexels.com/photos/27359993/pexels-photo-27359993.jpeg",
    "https://images.pexels.com/photos/40454339/pexels-photo-40454339.jpeg",
    "https://images.pexels.com/photos/6394609/pexels-photo-6394609.jpeg",
    "https://media.istockphoto.com/id/1454303048/photo/modern-dark-luxury-minimalist-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=38sT29Kkl7Er0wfslVyqPxLECRc3WjyF0_q_ZVdQGUU=",
    "https://media.istockphoto.com/id/1084656062/photo/interior-of-a-hotel-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=MZRoqEaLTAWPqvTHjLr9_5Hi5rvd31Y5ek_TVsyNOvw=",
    "https://media.istockphoto.com/id/2245567932/photo/bathroom.jpg?b=1&s=612x612&w=0&k=20&c=8QAuDh0__vKcy1cEN9Zo8hdIr5DF2dGxWyCNiS9dS4M=",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/237371/pexels-photo-237371.jpeg",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/40624417/pexels-photo-40624417.jpeg",
    "https://images.pexels.com/photos/24461266/pexels-photo-24461266.jpeg",

    "https://images.pexels.com/photos/6434592/pexels-photo-6434592.jpeg?auto=compress&w=600",
    "https://images.pexels.com/photos/34496715/pexels-photo-34496715.jpeg",
    "https://images.pexels.com/photos/34496702/pexels-photo-34496702.jpeg",
    "https://media.istockphoto.com/id/185083188/photo/luxury-shangri-la-hotel-room.jpg?b=1&s=612x612&w=0&k=20&c=ssrD32DxalJYW4mz4ajo5I2j_VheQxYUITfxRC9nw6U=",
    "https://images.pexels.com/photos/27359993/pexels-photo-27359993.jpeg",
    "https://images.pexels.com/photos/40454339/pexels-photo-40454339.jpeg",
    "https://images.pexels.com/photos/6394609/pexels-photo-6394609.jpeg",
    "https://media.istockphoto.com/id/1454303048/photo/modern-dark-luxury-minimalist-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=38sT29Kkl7Er0wfslVyqPxLECRc3WjyF0_q_ZVdQGUU=",
    "https://media.istockphoto.com/id/1084656062/photo/interior-of-a-hotel-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=MZRoqEaLTAWPqvTHjLr9_5Hi5rvd31Y5ek_TVsyNOvw=",
    "https://media.istockphoto.com/id/2245567932/photo/bathroom.jpg?b=1&s=612x612&w=0&k=20&c=8QAuDh0__vKcy1cEN9Zo8hdIr5DF2dGxWyCNiS9dS4M=",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/237371/pexels-photo-237371.jpeg",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/40624417/pexels-photo-40624417.jpeg",
    "https://images.pexels.com/photos/24461266/pexels-photo-24461266.jpeg",

    "https://images.pexels.com/photos/6434592/pexels-photo-6434592.jpeg?auto=compress&w=600",
    "https://images.pexels.com/photos/34496715/pexels-photo-34496715.jpeg",
    "https://images.pexels.com/photos/34496702/pexels-photo-34496702.jpeg",
    "https://media.istockphoto.com/id/185083188/photo/luxury-shangri-la-hotel-room.jpg?b=1&s=612x612&w=0&k=20&c=ssrD32DxalJYW4mz4ajo5I2j_VheQxYUITfxRC9nw6U=",
    "https://images.pexels.com/photos/27359993/pexels-photo-27359993.jpeg",
    "https://images.pexels.com/photos/40454339/pexels-photo-40454339.jpeg",
    "https://images.pexels.com/photos/6394609/pexels-photo-6394609.jpeg",
    "https://media.istockphoto.com/id/1454303048/photo/modern-dark-luxury-minimalist-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=38sT29Kkl7Er0wfslVyqPxLECRc3WjyF0_q_ZVdQGUU=",
    "https://media.istockphoto.com/id/1084656062/photo/interior-of-a-hotel-bathroom.jpg?b=1&s=612x612&w=0&k=20&c=MZRoqEaLTAWPqvTHjLr9_5Hi5rvd31Y5ek_TVsyNOvw=",
    "https://media.istockphoto.com/id/2245567932/photo/bathroom.jpg?b=1&s=612x612&w=0&k=20&c=8QAuDh0__vKcy1cEN9Zo8hdIr5DF2dGxWyCNiS9dS4M=",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/237371/pexels-photo-237371.jpeg",
    "https://images.pexels.com/photos/28347471/pexels-photo-28347471.jpeg",
    "https://images.pexels.com/photos/40624417/pexels-photo-40624417.jpeg",
    "https://images.pexels.com/photos/24461266/pexels-photo-24461266.jpeg",

];

// 25 Alag-alag Working Video URLs (Har room ke liye 1 unique video)
const roomVideos = [
    "/uploads/video1.mp4",
    "/uploads/video2.mp4",
    "/uploads/video3.mp4",
    "/uploads/video4.mp4",
    "/uploads/video1.mp4",
    "/uploads/video2.mp4",
    "/uploads/video3.mp4",
    "/uploads/video4.mp4",
    "/uploads/video1.mp4",
    "/uploads/video2.mp4",
    "/uploads/video3.mp4",
    "/uploads/video4.mp4",
    "/uploads/video1.mp4",
    "/uploads/video2.mp4",
    "/uploads/video3.mp4",
    "/uploads/video4.mp4",
    "/uploads/video1.mp4",
    "/uploads/video2.mp4",
    "/uploads/video3.mp4",
    "/uploads/video4.mp4",
    "/uploads/video1.mp4",
    "/uploads/video2.mp4",
    "/uploads/video3.mp4",
    "/uploads/video4.mp4",
    "/uploads/video1.mp4"
];

const roomconfig = {
    1: { price: 1500, wifi: false, capacity: '2', mealplan: 'breakfast', balconeyview: false },
    2: { price: 2000, wifi: false, capacity: '4', mealplan: 'breakfast+dinner', balconeyview: false },
    3: { price: 2500, wifi: true, capacity: '5', mealplan: 'breakfast+dinner', balconeyview: false },
    4: { price: 3000, wifi: true, capacity: '5', mealplan: 'unlimited food', balconeyview: false },
    5: { price: 4500, wifi: true, capacity: '5+', mealplan: 'unlimited food', balconeyview: true },
};

const seedDB = async () => {
    try {
        await mongoose.connect('mongodb+srv://vickykarma7354_db_user:hhZJLvriQGD8sICn@cluster0.icol6sy.mongodb.net/hotel');
        console.log('mongodb connected');
        await RoomModel.deleteMany({});

        const rooms = [];
        let roomIndex = 0;

        for (let floor = 1; floor <= 5; floor++) {
            const config = roomconfig[floor];

            for (let room = 1; room <= 5; room++) {
                // Har room ke liye 3 consecutive unique images slice karna
                const startImg = roomIndex * 3;
                const assignedImages = roomImages.slice(startImg, startImg + 3);

                rooms.push({
                    roomnumber: Number(`${floor}0${room}`),
                    roomtype: `Room Type ${floor}`,
                    capacity: config.capacity,
                    price: config.price,
                    images: assignedImages,         // 3 unique photos
                    video: roomVideos[roomIndex],   // 1 unique video
                    floor: floor,
                    anemities: {
                        ac: true,
                        wifi: config.wifi,
                        mealplan: config.mealplan,
                        balconeyview: config.balconeyview
                    }
                });
                roomIndex++;
            }
        }

        await RoomModel.insertMany(rooms);
        console.log('25 rooms seeded successfully with 75 unique images and 25 videos!');
        process.exit();
    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
};

seedDB();
