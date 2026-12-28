-- Sellos de un barrio (una base por barrio). Nunca el punto exacto: solo la distancia al lugar.
CREATE TABLE sellos (
  cuenta TEXT NOT NULL,
  lugar TEXT NOT NULL,
  fecha TEXT NOT NULL,
  hora TEXT NOT NULL,
  metros INTEGER NOT NULL,
  fotos INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (cuenta, lugar)
) WITHOUT ROWID;
