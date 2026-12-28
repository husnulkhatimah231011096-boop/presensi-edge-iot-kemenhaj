-- Skema database Sistem Presensi Pendukung Berbasis Edge-IoT
-- Sumber kebenaran: SCHEMA.md

CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL UNIQUE,
    template_id INT UNIQUE NULL,
    full_name VARCHAR(100) NOT NULL,
    employment_status ENUM('ASN', 'NON_ASN') NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attendance_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id VARCHAR(64) NOT NULL UNIQUE,
    employee_id VARCHAR(50) NOT NULL,
    attendance_type ENUM('MASUK', 'PULANG') NOT NULL,
    auth_method ENUM('FINGERPRINT', 'ADMIN_OVERRIDE') NOT NULL DEFAULT 'FINGERPRINT',
    device_timestamp DATETIME NOT NULL,
    server_received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sync_status ENUM('SYNCED', 'PENDING', 'FAILED') NOT NULL DEFAULT 'SYNCED',
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id VARCHAR(64) NOT NULL,
    employee_id VARCHAR(50) NOT NULL,
    action_type VARCHAR(50) NOT NULL DEFAULT 'ADMIN_OVERRIDE',
    reason TEXT NOT NULL,
    admin_name VARCHAR(100) NULL DEFAULT 'Admin Kemenhaj',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES attendance_logs(event_id),
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
);
