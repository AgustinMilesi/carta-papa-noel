# ✨ Carta a Papá Noel · Correo Mágico del Polo Norte

Aplicación web con estética navideña brillante para redactar tu carta formal a Papá Noel, agregar deseos con links de **Mercado Libre** mostrando la foto clickeable del producto (sin mostrar el hipervínculo), editarla cuando quieras y descargar o imprimir un **código QR decorado para el sobre de Navidad**.

## Características principales

- **Cuentas simples con base de datos real (Neon PostgreSQL)**: creá tu cuenta solo con nombre y contraseña (hash seguro con `pgcrypto` bcrypt y sesiones con tokens aleatorios).
- **Estética navideña brillante con detalles**: nieve animada, destellos dorados, guirnalda de luces navideñas titilantes, pergamino formal personalizable (3 papeles) y 4 sellos de lacre en relieve.
- **Redacción formal de carta a Papá Noel**: lugar, fecha, saludo formal, párrafos editables, plantillas formales prearmadas y firma manuscrita.
- **Regalos de Mercado Libre con foto clickeable**: pegá el link de la publicación para detectar el producto y su foto; el hipervínculo queda oculto y al hacer clic en la imagen te lleva directo a la publicación.
- **Estudio QR para el Sobre de Navidad**: descargá una tarjeta navideña lista para imprimir y pegar en el sobre (o solo el QR limpio), compartilo por WhatsApp y abrí el sobre mágico animado al escanearlo.

## Desarrollo local

```bash
npm install
npm run dev
```

## Compilación

```bash
npm run build
```
