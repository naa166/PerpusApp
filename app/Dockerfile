# --- Base image ---
FROM node:20-alpine

# --- Working directory ---
WORKDIR /usr/src/app

# --- Instalasi dependency (memanfaatkan layer cache) ---
COPY package*.json ./
RUN npm install --omit=dev

# --- Penyalinan source code ---
COPY src ./src
COPY public ./public

# --- Port aplikasi ---
EXPOSE 3000

# --- Health check bawaan image (selaras dengan endpoint /health) ---
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

# --- Jalankan sebagai non-root user demi keamanan ---
USER node

# --- Perintah menjalankan aplikasi ---
CMD ["node", "src/app.js"]
