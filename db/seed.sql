-- Datos iniciales
-- Practica 2 · API de reservas
--
-- Credenciales de demostracion (solo entorno local):
--   socio@padelmoncloa.es  /  Padel2026   (rol user)
--   admin@padelmoncloa.es  /  Admin2026   (rol admin)
--
-- Los hashes son bcrypt con coste 10.(funcion hash)

TRUNCATE TABLE reservas RESTART IDENTITY CASCADE;
TRUNCATE TABLE users    RESTART IDENTITY CASCADE;

INSERT INTO users (email, password_hash, rol) VALUES
  ('socio@padelmoncloa.es', '$2b$10$xaQZBsAdIqCpDtHLf5vU0.0roTEoamY0Y8eE58ACbmUzIf47BQaG.', 'user'),
  ('admin@padelmoncloa.es', '$2b$10$5M0pvvixVGPFltIykQhbb.YRin5IcxEkvgm4721TYK.N1/cb5q7ye', 'admin');

-- 25 reservas repartidas entre los dos usuarios.
-- Cada combinacion pista + franja es unica, como exige la restriccion.
INSERT INTO reservas (user_id, socio, pista, duracion, pagada, franja) VALUES
  -- Usuario 1 (socio) · franja de manana
  (1, 'Ana Gomez',      1,  90,  TRUE,  'manana'),
  (1, 'Luis Marin',     2,  60,  FALSE, 'manana'),
  (1, 'Marta Ruiz',     3,  120, TRUE,  'manana'),
  (1, 'Pablo Sanz',     4,  90,  FALSE, 'manana'),
  (1, 'Elena Vargas',   5,  60,  TRUE,  'manana'),
  (1, 'Javier Soto',    6,  90,  FALSE, 'manana'),
  (1, 'Carmen Diaz',    7,  120, TRUE,  'manana'),
  (1, 'Raul Mendez',    8,  60,  FALSE, 'manana'),
  (1, 'Nuria Castro',   9,  90,  TRUE,  'manana'),

  -- Usuario 1 (socio) · franja de tarde
  (1, 'Sergio Lopez',   1,  60,  FALSE, 'tarde'),
  (1, 'Lucia Pena',     2,  90,  TRUE,  'tarde'),
  (1, 'Diego Arias',    3,  120, FALSE, 'tarde'),
  (1, 'Rocio Herrera',  10, 90,  TRUE,  'tarde'),

  -- Usuario 2 (admin) · franja de tarde
  (2, 'Victor Nunez',   11, 60,  FALSE, 'tarde'),
  (2, 'Sara Blanco',    12, 90,  TRUE,  'tarde'),
  (2, 'Alvaro Prieto',  13, 120, FALSE, 'tarde'),
  (2, 'Irene Molina',   14, 60,  TRUE,  'tarde'),

  -- Usuario 2 (admin) · franja de noche
  (2, 'Hugo Ramos',     1,  90,  FALSE, 'noche'),
  (2, 'Clara Ibanez',   5,  60,  TRUE,  'noche'),
  (2, 'Tomas Gil',      8,  120, FALSE, 'noche'),
  (2, 'Laura Esteban',  11, 90,  TRUE,  'noche'),
  (2, 'Marcos Rey',     14, 60,  FALSE, 'noche'),
  (2, 'Beatriz Lara',   15, 90,  TRUE,  'noche'),
  (2, 'Oscar Vega',     16, 120, FALSE, 'noche'),
  (2, 'Patricia Cano',  17, 60,  TRUE,  'noche');