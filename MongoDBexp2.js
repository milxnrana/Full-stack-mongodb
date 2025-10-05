// studentManagement.js

const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/studentDB';

app.use(express.json());

// --------------------
// Student Schema & Model
// --------------------
const StudentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    age: { type: Number, required: true, min: 1 },
    course: { type: String, required: true }
}, { timestamps: true });

const Student = mongoose.model('Student', StudentSchema);

// --------------------
// Controller Functions
// --------------------

// CREATE a new student
const createStudent = async (req, res) => {
    try {
        const student = new Student(req.body);
        const savedStudent = await student.save();
        res.status(201).json(savedStudent);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// READ all students
const getAllStudents = async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// READ student by ID
const getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found' });
        res.json(student);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// UPDATE student by ID
const updateStudent = async (req, res) => {
    try {
        const updatedStudent = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedStudent) return res.status(404).json({ message: 'Student not found' });
        res.json(updatedStudent);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// DELETE student by ID
const deleteStudent = async (req, res) => {
    try {
        const deletedStudent = await Student.findByIdAndDelete(req.params.id);
        if (!deletedStudent) return res.status(404).json({ message: 'Student not found' });
        res.json({ message: 'Student deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// --------------------
// Routes
// --------------------
app.post('/api/students', createStudent);          // CREATE
app.get('/api/students', getAllStudents);         // READ all
app.get('/api/students/:id', getStudentById);     // READ one
app.put('/api/students/:id', updateStudent);      // UPDATE
app.delete('/api/students/:id', deleteStudent);   // DELETE

// Root route
app.get('/', (req, res) => {
    res.send('<h1>Student Management API is Running!</h1><p>Use /api/students for CRUD operations.</p>');
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found. Check your URL.' });
});

// --------------------
// MongoDB Connection & Start Server
// --------------------
mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB successfully.');
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
        });
    })
    .catch(err => console.error('❌ MongoDB connection error:', err.message));
