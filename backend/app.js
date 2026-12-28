import 'dotenv/config'
import express from 'express'
import UserRouter from './src/routes/UserRoute.js'
import RoomRouter from './src/routes/RoomRoute.js'
import BookingRouter from './src/routes/BookingRoute.js'
import AdminRouter from './src/routes/AdminRoute.js'
import PaymentRouter from './src/routes/PaymentRoute.js'
import NewUserRouter from './src/routes/NewUserRoute.js'
import MyBookingRouter from './src/routes/MyBookingRoute.js'
import homepageRoute from './src/routes/homepageRoute.js'
import DBconnect from './src/config/DBconnect.js'
import cookieParser from 'cookie-parser'
import cors from 'cors'

await DBconnect()

const app = express()
app.set('trust proxy', 1);

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));

app.use(express.json())
app.use(cookieParser())
app.use(express.static('public'))


app.use('/api/user/booking', MyBookingRouter)
app.use('/api/user', UserRouter)
app.use('/api/room', RoomRouter)
app.use('/api/booking', BookingRouter)
app.use('/api/admin', AdminRouter)
app.use('/api', PaymentRouter)
app.use('/api/profile', NewUserRouter)
app.use('/api/homepage', homepageRoute);


const port = process.env.PORT || 8001;

app.listen(port, () => {
    console.log(`server is listening on ${port}`);
})