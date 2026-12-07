-- Schema SafeInstal, Etapa 10
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)

-- Fără această linie, diacriticele se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS safeinstal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE safeinstal;

DROP TABLE IF EXISTS interventii;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE interventii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  descriere VARCHAR(500) NULL,
  rezolvata BOOLEAN NOT NULL DEFAULT FALSE,
  prioritate ENUM('mica', 'medie', 'mare') NOT NULL DEFAULT 'medie',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_interventii_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_interventii_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_interventii_user (user_id)
);

-- Date inițiale
INSERT INTO categorii (id, nume) VALUES
  (1, 'Instalații sanitare'),
  (2, 'Instalații termice'),
  (3, 'Întreținere');

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@safeinstal.local',
    '$2b$10$eCbVKzfdppgRfAw3zYonVOC0Tt6KCiGAU64kyz74kGgaSMFKpaoI.'),
  (2, 'Bogdan Demo', 'bogdan@safeinstal.local',
    '$2b$10$eCbVKzfdppgRfAw3zYonVOC0Tt6KCiGAU64kyz74kGgaSMFKpaoI.');

-- Intervenții diferite pentru fiecare utilizator, ca separarea datelor să se vadă
INSERT INTO interventii (user_id, categorie_id, titlu, descriere, rezolvata, prioritate) VALUES
  (1, 1, 'Scurgere țeavă baie principală', 'Clientul semnalează apă sub cadă; țeava de scurgere pare fisurată la îmbinare.', FALSE, 'mare'),
  (1, 3, 'Verificare anuală centrală termică', 'Revizie anuală obligatorie: curățare arzător, verificare presiune și etanșeitate.', TRUE, 'medie'),
  (1, 2, 'Înlocuire robinet calorifer', 'Robinetul termostatat din sufragerie nu mai închide complet.', FALSE, 'mica'),
  (1, 1, 'Desfundare scurgere chiuvetă bucătărie', 'Apa se scurge foarte greu; posibil depuneri de grăsime în sifon.', FALSE, 'medie'),
  (2, 2, 'Aerisire calorifere dormitor', 'Caloriferele se încălzesc doar jos; aerisire și verificare presiune.', TRUE, 'mica'),
  (2, 2, 'Fără apă caldă la centrală', 'Centrala pornește pe încălzire, dar nu livrează apă caldă menajeră.', FALSE, 'mare'),
  (2, NULL, 'Programare vizită de evaluare', NULL, FALSE, 'medie');
