-- Optional: Create additional tables or insert initial data
CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO messages (content) VALUES 
    ('Welcome to Docker Web App!'),
    ('PostgreSQL is running in a container'),
    ('Node.js web server is connected to the database')
ON CONFLICT DO NOTHING;