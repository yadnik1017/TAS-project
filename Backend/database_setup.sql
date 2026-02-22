-- Create the database (run this first in PostgreSQL)


-- Connect to the database, then run the following:

-- Create custom ENUM type for status
CREATE TYPE appointment_status AS ENUM ('Scheduled', 'In Progress', 'Completed', 'Cancelled');

-- Create the technician_appointment table
CREATE TABLE technician_appointment (
    appointment_id SERIAL PRIMARY KEY,
    technician_name VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    service_type VARCHAR(255) NOT NULL,
    appointment_date DATE NOT NULL CHECK (appointment_date >= CURRENT_DATE),
    appointment_time TIME NOT NULL,
    location VARCHAR(500) NOT NULL,
    issue_description VARCHAR(500),
    status appointment_status DEFAULT 'Scheduled',
    service_charge DECIMAL(10, 2) NOT NULL CHECK (service_charge >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create a trigger to call the function before each update
CREATE TRIGGER update_technician_appointment_updated_at
    BEFORE UPDATE ON technician_appointment
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing
INSERT INTO technician_appointment (
    technician_name, 
    customer_name, 
    service_type, 
    appointment_date, 
    appointment_time, 
    location, 
    issue_description, 
    status, 
    service_charge
) VALUES 
    ('John Doe', 'Alice Smith', 'AC Repair', '2026-02-10', '10:00:00', '123 Main St, Mumbai', 'AC not cooling properly', 'Scheduled', 500.00),
    ('Jane Wilson', 'Bob Johnson', 'Plumbing', '2026-02-15', '14:00:00', '456 Park Ave, Mumbai', 'Leaking pipe in kitchen', 'Scheduled', 750.00),
    ('Mike Brown', 'Carol White', 'Electrical', '2026-02-20', '09:00:00', '789 Lake Road, Mumbai', 'Power outage in bedroom', 'Scheduled', 1000.00);