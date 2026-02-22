const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Technician Appointment System API is running!' });
});

// GET all appointments
app.get('/api/appointments', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM technician_appointment ORDER BY appointment_date ASC, appointment_time ASC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error while fetching appointments' });
  }
});

// GET single appointment by ID
app.get('/api/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM technician_appointment WHERE appointment_id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error while fetching appointment' });
  }
});

// POST create new appointment
app.post('/api/appointments', async (req, res) => {
  try {
    const {
      technician_name,
      customer_name,
      service_type,
      appointment_date,
      appointment_time,
      location,
      issue_description,
      status,
      service_charge
    } = req.body;

    // Validation
    if (!technician_name || !customer_name || !service_type || !appointment_date || 
        !appointment_time || !location || service_charge === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (service_charge < 0) {
      return res.status(400).json({ error: 'Service charge must be non-negative' });
    }

    const result = await pool.query(
      `INSERT INTO technician_appointment 
       (technician_name, customer_name, service_type, appointment_date, appointment_time, 
        location, issue_description, status, service_charge) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [technician_name, customer_name, service_type, appointment_date, appointment_time, 
       location, issue_description || null, status || 'Scheduled', service_charge]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    if (err.message.includes('appointment_date')) {
      res.status(400).json({ error: 'Appointment date cannot be in the past' });
    } else {
      res.status(500).json({ error: 'Server error while creating appointment' });
    }
  }
});

// PUT update appointment
app.put('/api/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      technician_name,
      customer_name,
      service_type,
      appointment_date,
      appointment_time,
      location,
      issue_description,
      status,
      service_charge
    } = req.body;

    // Validation
    if (!technician_name || !customer_name || !service_type || !appointment_date || 
        !appointment_time || !location || service_charge === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (service_charge < 0) {
      return res.status(400).json({ error: 'Service charge must be non-negative' });
    }

    const result = await pool.query(
      `UPDATE technician_appointment 
       SET technician_name = $1, customer_name = $2, service_type = $3, 
           appointment_date = $4, appointment_time = $5, location = $6, 
           issue_description = $7, status = $8, service_charge = $9 
       WHERE appointment_id = $10 
       RETURNING *`,
      [technician_name, customer_name, service_type, appointment_date, appointment_time, 
       location, issue_description || null, status || 'Scheduled', service_charge, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    if (err.message.includes('appointment_date')) {
      res.status(400).json({ error: 'Appointment date cannot be in the past' });
    } else {
      res.status(500).json({ error: 'Server error while updating appointment' });
    }
  }
});

// DELETE appointment
app.delete('/api/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM technician_appointment WHERE appointment_id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    res.json({ message: 'Appointment deleted successfully', appointment: result.rows[0] });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error while deleting appointment' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});