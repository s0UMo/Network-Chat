-- Database Schema for Local Network Chat Application
-- This SQL file provides the schema for a real backend implementation

-- Create Database
CREATE DATABASE local_network_chat;
USE local_network_chat;

-- Users Table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    profile_image VARCHAR(255),
    status_message VARCHAR(200)
);

-- Messages Table
CREATE TABLE messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    message_type ENUM('text', 'image', 'file') DEFAULT 'text',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    parent_message_id INT NULL, -- For reply functionality
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_message_id) REFERENCES messages(id) ON DELETE SET NULL,
    INDEX idx_created_at (created_at),
    INDEX idx_user_id (user_id)
);

-- Online Users Table (for tracking active users)
CREATE TABLE online_users (
    user_id INT PRIMARY KEY,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    socket_id VARCHAR(100),
    ip_address VARCHAR(45),
    user_agent TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Chat Rooms Table (for future group chat functionality)
CREATE TABLE chat_rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_private BOOLEAN DEFAULT FALSE,
    max_members INT DEFAULT 100,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Room Members Table (for managing room memberships)
CREATE TABLE room_members (
    room_id INT NOT NULL,
    user_id INT NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    role ENUM('admin', 'moderator', 'member') DEFAULT 'member',
    is_muted BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (room_id, user_id),
    FOREIGN KEY (room_id) REFERENCES chat_rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Room Messages Table (for room-specific messages)
CREATE TABLE room_messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_id INT NOT NULL,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    message_type ENUM('text', 'image', 'file', 'system') DEFAULT 'text',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (room_id) REFERENCES chat_rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_room_created (room_id, created_at)
);

-- User Sessions Table (for managing login sessions)
CREATE TABLE user_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_session_token (session_token),
    INDEX idx_expires_at (expires_at)
);

-- Message Reactions Table (for emoji reactions)
CREATE TABLE message_reactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    message_id INT NOT NULL,
    user_id INT NOT NULL,
    reaction VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_message_reaction (message_id, user_id, reaction),
    FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- File Uploads Table (for handling file attachments)
CREATE TABLE file_uploads (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- User Preferences Table
CREATE TABLE user_preferences (
    user_id INT PRIMARY KEY,
    theme ENUM('light', 'dark', 'auto') DEFAULT 'light',
    notifications_enabled BOOLEAN DEFAULT TRUE,
    sound_enabled BOOLEAN DEFAULT TRUE,
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(50) DEFAULT 'UTC',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert some sample data
INSERT INTO users (username, password_hash, email) VALUES 
('admin', '$2b$10$example_hash_for_admin', 'admin@localhost'),
('alice', '$2b$10$example_hash_for_alice', 'alice@localhost'),
('bob', '$2b$10$example_hash_for_bob', 'bob@localhost'),
('charlie', '$2b$10$example_hash_for_charlie', 'charlie@localhost');

INSERT INTO user_preferences (user_id, theme) VALUES 
(1, 'dark'),
(2, 'light'),
(3, 'light'),
(4, 'dark');

-- Create a general chat room
INSERT INTO chat_rooms (name, description, created_by) VALUES 
('General', 'Main chat room for all users', 1);

-- Add all users to the general room
INSERT INTO room_members (room_id, user_id, role) VALUES 
(1, 1, 'admin'),
(1, 2, 'member'),
(1, 3, 'member'),
(1, 4, 'member');

-- Views for common queries
CREATE VIEW active_users AS
SELECT u.id, u.username, u.last_seen, ou.last_activity, 
       CASE WHEN ou.user_id IS NOT NULL THEN TRUE ELSE FALSE END as is_online
FROM users u 
LEFT JOIN online_users ou ON u.id = ou.user_id
WHERE u.is_active = TRUE;

CREATE VIEW recent_messages AS
SELECT m.id, m.content, m.created_at, u.username, u.id as user_id
FROM messages m
JOIN users u ON m.user_id = u.id
WHERE m.is_deleted = FALSE
ORDER BY m.created_at DESC
LIMIT 100;

-- Stored Procedures
DELIMITER //

-- Procedure to add a new user
CREATE PROCEDURE AddUser(
    IN p_username VARCHAR(50),
    IN p_password_hash VARCHAR(255),
    IN p_email VARCHAR(100)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    INSERT INTO users (username, password_hash, email) 
    VALUES (p_username, p_password_hash, p_email);
    
    SET @new_user_id = LAST_INSERT_ID();
    
    INSERT INTO user_preferences (user_id) VALUES (@new_user_id);
    
    COMMIT;
    
    SELECT @new_user_id as user_id;
END //

-- Procedure to set user online status
CREATE PROCEDURE SetUserOnline(
    IN p_user_id INT,
    IN p_socket_id VARCHAR(100),
    IN p_ip_address VARCHAR(45),
    IN p_user_agent TEXT
)
BEGIN
    INSERT INTO online_users (user_id, socket_id, ip_address, user_agent, last_activity)
    VALUES (p_user_id, p_socket_id, p_ip_address, p_user_agent, CURRENT_TIMESTAMP)
    ON DUPLICATE KEY UPDATE 
        socket_id = p_socket_id,
        ip_address = p_ip_address,
        user_agent = p_user_agent,
        last_activity = CURRENT_TIMESTAMP;
    
    UPDATE users SET last_seen = CURRENT_TIMESTAMP WHERE id = p_user_id;
END //

-- Procedure to set user offline
CREATE PROCEDURE SetUserOffline(
    IN p_user_id INT
)
BEGIN
    DELETE FROM online_users WHERE user_id = p_user_id;
    UPDATE users SET last_seen = CURRENT_TIMESTAMP WHERE id = p_user_id;
END //

-- Procedure to add a message
CREATE PROCEDURE AddMessage(
    IN p_user_id INT,
    IN p_content TEXT,
    IN p_message_type VARCHAR(10)
)
BEGIN
    INSERT INTO messages (user_id, content, message_type)
    VALUES (p_user_id, p_content, p_message_type);
    
    SELECT LAST_INSERT_ID() as message_id;
END //

-- Procedure to get recent messages
CREATE PROCEDURE GetRecentMessages(
    IN p_limit INT DEFAULT 50
)
BEGIN
    SELECT m.id, m.content, m.message_type, m.created_at,
           u.id as user_id, u.username
    FROM messages m
    JOIN users u ON m.user_id = u.id
    WHERE m.is_deleted = FALSE
    ORDER BY m.created_at DESC
    LIMIT p_limit;
END //

-- Procedure to clean up old sessions
CREATE PROCEDURE CleanupExpiredSessions()
BEGIN
    DELETE FROM user_sessions 
    WHERE expires_at < CURRENT_TIMESTAMP OR is_active = FALSE;
END //

DELIMITER ;

-- Triggers
DELIMITER //

-- Trigger to update last_seen when user sends a message
CREATE TRIGGER update_last_seen_on_message
    AFTER INSERT ON messages
    FOR EACH ROW
BEGIN
    UPDATE users SET last_seen = CURRENT_TIMESTAMP WHERE id = NEW.user_id;
END //

-- Trigger to clean up online_users when user is deleted
CREATE TRIGGER cleanup_online_user
    BEFORE DELETE ON users
    FOR EACH ROW
BEGIN
    DELETE FROM online_users WHERE user_id = OLD.id;
END //

DELIMITER ;

-- Indexes for performance
CREATE INDEX idx_messages_user_created ON messages(user_id, created_at);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_last_seen ON users(last_seen);
CREATE INDEX idx_online_users_activity ON online_users(last_activity);

-- Event to clean up old data (runs daily)
CREATE EVENT cleanup_old_data
ON SCHEDULE EVERY 1 DAY
DO
BEGIN
    -- Clean up expired sessions
    CALL CleanupExpiredSessions();
    
    -- Remove users who haven't been seen for 30 days from online_users
    DELETE FROM online_users 
    WHERE last_activity < DATE_SUB(NOW(), INTERVAL 30 DAY);
    
    -- Optionally, delete very old messages (older than 1 year)
    -- DELETE FROM messages WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);
END;