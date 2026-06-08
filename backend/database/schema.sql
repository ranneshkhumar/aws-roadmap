CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =========================================
-- USERS
-- =========================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(255) NOT NULL,

    email VARCHAR(255) UNIQUE NOT NULL,

    password_hash TEXT NOT NULL,

    role VARCHAR(30) NOT NULL DEFAULT 'CLOUD_ENTHUSIAST'
        CHECK (role IN ('CORE', 'CREW', 'CLOUD_ENTHUSIAST')),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- LEVELS
-- =========================================

CREATE TABLE levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    order_no INTEGER NOT NULL UNIQUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- MODULES
-- =========================================

CREATE TABLE modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    level_id UUID NOT NULL REFERENCES levels(id) ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    description TEXT,

    module_order INTEGER NOT NULL,

    points INTEGER NOT NULL DEFAULT 5,

    is_published BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- RESOURCES
-- =========================================

CREATE TABLE resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    resource_type VARCHAR(20) NOT NULL
        CHECK (resource_type IN ('PDF', 'PPT')),

    file_url TEXT NOT NULL,

    resource_order INTEGER NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- QUIZZES
-- =========================================

CREATE TABLE quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    module_id UUID UNIQUE NOT NULL
        REFERENCES modules(id) ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- QUESTIONS
-- =========================================

CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,

    question TEXT NOT NULL,

    option_a TEXT NOT NULL,

    option_b TEXT NOT NULL,

    option_c TEXT NOT NULL,

    option_d TEXT NOT NULL,

    correct_answer CHAR(1)
        CHECK (correct_answer IN ('A', 'B', 'C', 'D')),

    explanation TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- USER RESOURCE PROGRESS
-- =========================================

CREATE TABLE user_resource_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,

    completed BOOLEAN DEFAULT FALSE,

    completed_at TIMESTAMP
);

-- =========================================
-- QUIZ ATTEMPTS
-- SINGLE ATTEMPT ONLY
-- =========================================

CREATE TABLE quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,

    score INTEGER NOT NULL,

    total_questions INTEGER NOT NULL,

    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(user_id, quiz_id)
);

-- =========================================
-- MODULE PROGRESS
-- =========================================

CREATE TABLE user_module_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,

    completed BOOLEAN DEFAULT FALSE,

    completed_at TIMESTAMP,

    UNIQUE(user_id, module_id)
);

-- =========================================
-- POINTS HISTORY
-- =========================================

CREATE TABLE points_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    module_id UUID REFERENCES modules(id) ON DELETE SET NULL,

    points INTEGER NOT NULL,

    reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- INDEXES
-- =========================================

CREATE INDEX idx_users_email
ON users(email);

CREATE INDEX idx_modules_level
ON modules(level_id);

CREATE INDEX idx_resources_module
ON resources(module_id);

CREATE INDEX idx_questions_quiz
ON questions(quiz_id);

CREATE INDEX idx_progress_user
ON user_module_progress(user_id);

CREATE INDEX idx_points_user
ON points_history(user_id);