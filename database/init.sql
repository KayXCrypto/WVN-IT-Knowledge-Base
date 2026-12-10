CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS departments(
 id SERIAL PRIMARY KEY, code VARCHAR(30) UNIQUE NOT NULL, name VARCHAR(120) NOT NULL,
 is_active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS knowledge_types(
 id SERIAL PRIMARY KEY, code VARCHAR(40) UNIQUE NOT NULL, name VARCHAR(120) NOT NULL,
 is_active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS sop_documents(
 id UUID PRIMARY KEY, document_code VARCHAR(80) UNIQUE, title VARCHAR(300) NOT NULL,
 description TEXT, department_id INT REFERENCES departments(id),
 knowledge_type_id INT REFERENCES knowledge_types(id), filename VARCHAR(255) NOT NULL,
 stored_path TEXT NOT NULL, mime_type VARCHAR(150), file_size BIGINT DEFAULT 0,
 owner_username VARCHAR(150), status VARCHAR(30) DEFAULT 'uploaded',
 current_version VARCHAR(40) DEFAULT '1.0', created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS sop_sections(
 id UUID PRIMARY KEY, document_id UUID REFERENCES sop_documents(id) ON DELETE CASCADE,
 version VARCHAR(40), section_title VARCHAR(500), page_number INT, content TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS knowledge_records(
 id UUID PRIMARY KEY, document_id UUID REFERENCES sop_documents(id) ON DELETE CASCADE,
 department_id INT REFERENCES departments(id), knowledge_type_id INT REFERENCES knowledge_types(id),
 record_code VARCHAR(100) UNIQUE, title VARCHAR(500), problem TEXT,
 symptoms JSONB DEFAULT '[]', prerequisites JSONB DEFAULT '[]', procedures JSONB DEFAULT '[]',
 resolution TEXT, source_filename VARCHAR(255), source_version VARCHAR(40), source_page INT,
 status VARCHAR(30) DEFAULT 'pending_review', extracted_json JSONB DEFAULT '{}',
 created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS knowledge_chunks(
 id UUID PRIMARY KEY, document_id UUID REFERENCES sop_documents(id) ON DELETE CASCADE,
 section_id UUID REFERENCES sop_sections(id) ON DELETE CASCADE,
 department_id INT REFERENCES departments(id), content TEXT NOT NULL, page_number INT,
 chunk_index INT, search_vector TSVECTOR GENERATED ALWAYS AS
 (to_tsvector('simple', coalesce(content,''))) STORED);
CREATE INDEX IF NOT EXISTS knowledge_chunks_fts ON knowledge_chunks USING GIN(search_vector);
CREATE TABLE IF NOT EXISTS ai_chat_sessions(
 id UUID PRIMARY KEY, username VARCHAR(150), title VARCHAR(300), created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS ai_chat_messages(
 id UUID PRIMARY KEY, session_id UUID REFERENCES ai_chat_sessions(id) ON DELETE CASCADE,
 role VARCHAR(20), content TEXT, sources JSONB DEFAULT '[]', created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS ai_feedback(
 id UUID PRIMARY KEY, message_id UUID REFERENCES ai_chat_messages(id), username VARCHAR(150),
 rating SMALLINT CHECK(rating IN(-1,1)), comment TEXT, created_at TIMESTAMPTZ DEFAULT NOW());
INSERT INTO departments(code,name) VALUES
 ('IT-INF','IT Infrastructure'),('IT-NET','IT Network'),('IT-SEC','IT Security'),
 ('IT-APP','IT Application'),('IT-SUP','IT Support'),('IT-PRO','Production IT'),('IT-MES','MES / System')
ON CONFLICT DO NOTHING;
INSERT INTO knowledge_types(code,name) VALUES
 ('SOP','Standard Operating Procedure'),('WI','Work Instruction'),('TROUBLESHOOTING','Troubleshooting'),
 ('CONFIGURATION','Configuration'),('MAINTENANCE','Maintenance'),('SECURITY','Security'),
 ('FAQ','FAQ'),('PROJECT','Project Document')
ON CONFLICT DO NOTHING;
