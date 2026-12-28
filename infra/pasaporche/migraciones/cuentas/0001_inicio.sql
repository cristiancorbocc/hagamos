-- Cuentas del Pasaporche. Se entra con Google ("google" es el código que identifica esa cuenta), con mail y contraseña, o con
-- los dos. "clave" es el resultado de scrypt con sal propia: la contraseña no se guarda ni se puede leer.
CREATE TABLE cuentas (
  id TEXT PRIMARY KEY,
  google TEXT UNIQUE,
  mail TEXT UNIQUE,
  clave TEXT,
  usuario TEXT NOT NULL UNIQUE COLLATE NOCASE,
  terminos TEXT NOT NULL,
  creada TEXT NOT NULL,
  dia_intentos TEXT NOT NULL DEFAULT '',
  intentos INTEGER NOT NULL DEFAULT 0,
  CHECK (google IS NOT NULL OR (mail IS NOT NULL AND clave IS NOT NULL))
);
-- De cada sesión se guarda la huella del código, nunca el código: con la base en la mano no se puede entrar.
CREATE TABLE sesiones (huella TEXT PRIMARY KEY, cuenta TEXT NOT NULL, vence INTEGER NOT NULL);
CREATE INDEX sesiones_cuenta ON sesiones (cuenta);
-- Quien ya probó quién es y todavía no eligió usuario ni aceptó los términos. Dura 30 minutos.
CREATE TABLE altas (huella TEXT PRIMARY KEY, google TEXT, mail TEXT, clave TEXT, vence INTEGER NOT NULL);
-- Códigos de 6 números que mandamos por mail. Duran 15 minutos y 5 intentos.
CREATE TABLE codigos (huella TEXT PRIMARY KEY, mail TEXT NOT NULL, codigo TEXT NOT NULL, intentos INTEGER NOT NULL DEFAULT 0, vence INTEGER NOT NULL);
-- Frenos contra abusos: solo huellas, nunca el mail ni la conexión.
CREATE TABLE frenos (huella TEXT PRIMARY KEY, cantidad INTEGER NOT NULL, vence INTEGER NOT NULL);
