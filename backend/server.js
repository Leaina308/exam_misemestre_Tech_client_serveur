import express from 'express';
import cors from 'cors';
import adminRoutes from './routes/admin.route.js';
import studentRoutes from './routes/student.route.js';
import courseRoutes from './routes/course.route.js';
import instructorRoutes from './routes/instructor.route.js';
import enrollmentRoutes from './routes/enrollment.route.js';


const app = express();
const PORT = process.env.PORT || 5000;

app.use (cors());
app.use(express.json());
app.use('/api/v1/auth', adminRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/instructors', instructorRoutes);
app.use('/api/v1/enrollments', enrollmentRoutes);

app.get ('/api/message', (req, res) => {
    res.json({ message: 'Bonjour, ce message vient du backend!' });
});

app.listen(PORT, () => { console.log('Le serveur demarre sur http://localhost:' + PORT); });
