# Stage 1: Build Tailwind CSS
FROM node:22-alpine AS css-builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY styles ./styles
COPY templates ./templates
RUN npm run css:build

# Stage 2: Build Rust Release Binary
FROM rust:1-slim AS rust-builder
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY src ./src
COPY templates ./templates
RUN cargo build --release

# Stage 3: Minimal Runtime Image
FROM debian:bookworm-slim AS runtime
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=rust-builder /app/target/release/profile-web /app/profile-web
COPY --from=css-builder /app/static/css/app.css /app/static/css/app.css
COPY content ./content
COPY static ./static
ENV RUST_LOG=info
EXPOSE 3000
CMD ["/app/profile-web"]
