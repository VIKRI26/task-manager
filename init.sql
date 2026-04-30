-- Buat database (jalankan di psql sebagai superuser)
CREATE DATABASE task_manager;

-- Sambungkan ke database task_manager lalu jalankan:
CREATE TABLE IF NOT EXISTS tasks (
  id           SERIAL PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  description  TEXT,
  is_completed BOOLEAN DEFAULT false,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
