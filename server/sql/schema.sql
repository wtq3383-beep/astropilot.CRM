CREATE DATABASE IF NOT EXISTS jiandangguanjia DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jiandangguanjia;

CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  openid VARCHAR(64) NOT NULL UNIQUE,
  nickname VARCHAR(100) DEFAULT NULL,
  avatar_url VARCHAR(255) DEFAULT NULL,
  real_name VARCHAR(50) DEFAULT NULL,
  gender ENUM('male', 'female', 'unknown') DEFAULT 'unknown',
  birthday DATE DEFAULT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  elder_mode TINYINT(1) NOT NULL DEFAULT 0,
  notify_enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE family_members (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  name VARCHAR(50) NOT NULL,
  gender ENUM('male', 'female', 'unknown') DEFAULT 'unknown',
  birthday DATE DEFAULT NULL,
  relation VARCHAR(30) NOT NULL,
  avatar_url VARCHAR(255) DEFAULT NULL,
  remark VARCHAR(255) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_family_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE health_profiles (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  profile_type ENUM('self', 'family_member') NOT NULL,
  member_id BIGINT DEFAULT NULL,
  display_name VARCHAR(50) NOT NULL,
  gender ENUM('male', 'female', 'unknown') DEFAULT 'unknown',
  birthday DATE DEFAULT NULL,
  relation VARCHAR(30) DEFAULT NULL,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_profile_member FOREIGN KEY (member_id) REFERENCES family_members(id)
);

CREATE TABLE reports (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  profile_id BIGINT NOT NULL,
  report_year INT NOT NULL,
  check_date DATE NOT NULL,
  hospital_name VARCHAR(100) NOT NULL,
  source_type ENUM('image', 'pdf', 'manual') NOT NULL DEFAULT 'image',
  file_count INT NOT NULL DEFAULT 0,
  summary TEXT DEFAULT NULL,
  abnormal_count INT NOT NULL DEFAULT 0,
  risk_level ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'low',
  tags JSON DEFAULT NULL,
  is_favorite TINYINT(1) NOT NULL DEFAULT 0,
  is_top TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('draft', 'completed') NOT NULL DEFAULT 'draft',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_report_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_report_profile FOREIGN KEY (profile_id) REFERENCES health_profiles(id)
);

CREATE TABLE report_files (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  report_id BIGINT NOT NULL,
  file_type ENUM('image', 'pdf') NOT NULL,
  file_url VARCHAR(255) NOT NULL,
  file_name VARCHAR(255) DEFAULT NULL,
  page_index INT NOT NULL DEFAULT 0,
  ocr_status ENUM('pending', 'processing', 'success', 'partial_success', 'failed') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_report_file_report FOREIGN KEY (report_id) REFERENCES reports(id)
);

CREATE TABLE indicator_definitions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  aliases JSON DEFAULT NULL,
  category VARCHAR(50) NOT NULL,
  value_type ENUM('number', 'text', 'range_pair') NOT NULL DEFAULT 'number',
  default_unit VARCHAR(30) DEFAULT NULL,
  normal_min DECIMAL(10, 2) DEFAULT NULL,
  normal_max DECIMAL(10, 2) DEFAULT NULL,
  better_direction ENUM('up', 'down', 'range') NOT NULL DEFAULT 'range',
  is_key_indicator TINYINT(1) NOT NULL DEFAULT 0,
  explanation TEXT DEFAULT NULL,
  suggestion_template TEXT DEFAULT NULL,
  enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE indicator_results (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  report_id BIGINT NOT NULL,
  profile_id BIGINT NOT NULL,
  indicator_definition_id BIGINT DEFAULT NULL,
  original_name VARCHAR(100) NOT NULL,
  indicator_name VARCHAR(100) NOT NULL,
  category VARCHAR(50) DEFAULT NULL,
  value_text VARCHAR(100) DEFAULT NULL,
  value_number DECIMAL(10, 2) DEFAULT NULL,
  second_value_number DECIMAL(10, 2) DEFAULT NULL,
  unit VARCHAR(30) DEFAULT NULL,
  normal_min DECIMAL(10, 2) DEFAULT NULL,
  normal_max DECIMAL(10, 2) DEFAULT NULL,
  abnormal_flag ENUM('normal', 'high', 'low', 'text_abnormal') NOT NULL DEFAULT 'normal',
  is_abnormal TINYINT(1) NOT NULL DEFAULT 0,
  raw_reference_text VARCHAR(100) DEFAULT NULL,
  raw_source_text TEXT DEFAULT NULL,
  source_method ENUM('ocr', 'manual') NOT NULL DEFAULT 'manual',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_indicator_result_report FOREIGN KEY (report_id) REFERENCES reports(id),
  CONSTRAINT fk_indicator_result_profile FOREIGN KEY (profile_id) REFERENCES health_profiles(id),
  CONSTRAINT fk_indicator_result_definition FOREIGN KEY (indicator_definition_id) REFERENCES indicator_definitions(id)
);

CREATE TABLE ocr_tasks (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  report_id BIGINT DEFAULT NULL,
  file_id BIGINT DEFAULT NULL,
  status ENUM('pending', 'processing', 'success', 'partial_success', 'failed') NOT NULL DEFAULT 'pending',
  provider VARCHAR(50) DEFAULT 'tencent-cloud-ocr',
  raw_result JSON DEFAULT NULL,
  parsed_result JSON DEFAULT NULL,
  confidence_score DECIMAL(5, 2) DEFAULT NULL,
  error_message VARCHAR(255) DEFAULT NULL,
  started_at DATETIME DEFAULT NULL,
  finished_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ocr_report FOREIGN KEY (report_id) REFERENCES reports(id),
  CONSTRAINT fk_ocr_file FOREIGN KEY (file_id) REFERENCES report_files(id)
);

CREATE TABLE analysis_results (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  report_id BIGINT NOT NULL,
  profile_id BIGINT NOT NULL,
  indicator_definition_id BIGINT DEFAULT NULL,
  current_result_id BIGINT NOT NULL,
  previous_result_id BIGINT DEFAULT NULL,
  trend_label VARCHAR(30) NOT NULL,
  change_value DECIMAL(10, 2) DEFAULT NULL,
  change_rate DECIMAL(10, 2) DEFAULT NULL,
  risk_level ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'low',
  summary_text VARCHAR(255) DEFAULT NULL,
  generated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_analysis_report FOREIGN KEY (report_id) REFERENCES reports(id),
  CONSTRAINT fk_analysis_profile FOREIGN KEY (profile_id) REFERENCES health_profiles(id),
  CONSTRAINT fk_analysis_definition FOREIGN KEY (indicator_definition_id) REFERENCES indicator_definitions(id),
  CONSTRAINT fk_analysis_current_result FOREIGN KEY (current_result_id) REFERENCES indicator_results(id),
  CONSTRAINT fk_analysis_previous_result FOREIGN KEY (previous_result_id) REFERENCES indicator_results(id)
);

CREATE TABLE reminders (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  profile_id BIGINT NOT NULL,
  reminder_type ENUM('annual_check', 'recheck', 'ocr_review', 'persistent_abnormal') NOT NULL,
  title VARCHAR(100) NOT NULL,
  content VARCHAR(255) NOT NULL,
  due_at DATETIME NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  is_sent TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_reminder_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_reminder_profile FOREIGN KEY (profile_id) REFERENCES health_profiles(id)
);

CREATE INDEX idx_reports_profile_date ON reports(profile_id, check_date DESC);
CREATE INDEX idx_indicator_results_report ON indicator_results(report_id);
CREATE INDEX idx_indicator_results_profile_name ON indicator_results(profile_id, indicator_name);
CREATE INDEX idx_analysis_report ON analysis_results(report_id);
CREATE INDEX idx_reminders_profile_due ON reminders(profile_id, due_at DESC);
