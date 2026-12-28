-- Cuentas del Pasaporche. "google" es el código que identifica la cuenta de Google: no se guarda mail, nombre ni foto.
CREATE TABLE cuentas (
  id TEXT PRIMARY KEY,
  google TEXT NOT NULL UNIQUE,
  usuario TEXT NOT NULL UNIQUE COLLATE NOCASE,
  terminos TEXT NOT NULL,
  creada TEXT NOT NULL,
  dia_intentos TEXT NOT NULL DEFAULT '',
  intentos INTEGER NOT NULL DEFAULT 0
);
-- De cada sesión se guarda la huella del código, nunca el código: con la base en la mano no se puede entrar.
CREATE TABLE sesiones (huella TEXT PRIMARY KEY, cuenta TEXT NOT NULL, vence INTEGER NOT NULL);
CREATE INDEX sesiones_cuenta ON sesiones (cuenta);
-- Quien ya entró con Google y todavía no eligió usuario ni aceptó los términos. Dura 30 minutos.
CREATE TABLE altas (huella TEXT PRIMARY KEY, google TEXT NOT NULL, vence INTEGER NOT NULL);
