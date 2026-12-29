-- Quién sale en la foto del pasaporte: un animal porteño de la lista cerrada de reglasCuenta.ts (dueño, 28/12/2026).
ALTER TABLE cuentas ADD COLUMN animal TEXT NOT NULL DEFAULT 'carpincho';
