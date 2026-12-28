-- Sellos de un barrio (una base por barrio). Nunca el punto exacto: solo la distancia al lugar.
CREATE TABLE sellos (
  cuenta TEXT NOT NULL,
  lugar TEXT NOT NULL,
  fecha TEXT NOT NULL,
  hora TEXT NOT NULL,
  metros INTEGER NOT NULL,
  fotos INTEGER NOT NULL DEFAULT 0,
  recuerdo TEXT, -- la foto que eligió para su pasaporte; si esa ya no está, vale la primera
  PRIMARY KEY (cuenta, lugar)
) WITHOUT ROWID;
-- Qué foto es de quién y de dónde. La foto en sí va aparte, en R2 (palermo/<cuenta>/<id>.jpg): así la base queda liviana.
CREATE TABLE fotos (
  id TEXT PRIMARY KEY,
  cuenta TEXT NOT NULL,
  lugar TEXT NOT NULL,
  fecha TEXT NOT NULL,
  hora TEXT NOT NULL,
  bytes INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX fotos_cuenta ON fotos (cuenta, lugar);
