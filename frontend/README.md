# Crumb Notes - Giao diện người dùng

Trang web công thức làm bánh **Crumb Notes** ("Công thức làm bánh dễ làm theo"), xây dựng bằng Next.js (App Router), TypeScript và Tailwind CSS, kết nối trực tiếp với Spring Boot REST API.

## Yêu cầu hệ thống

- Node.js phiên bản 20 trở lên (khuyến nghị Node.js 22 LTS; đã kiểm tra trên Node.js v22.18.0)
- npm phiên bản 10 trở lên

## Cài đặt và khởi chạy

Di chuyển vào thư mục `frontend`:

```bash
cd frontend
```

Cài đặt các gói phụ thuộc:

```bash
npm install
```

Chạy môi trường phát triển:

```bash
npm run dev
```

Ứng dụng chạy mặc định tại `http://localhost:3000`.

Build phiên bản production:

```bash
npm run build
```

Kiểm tra lint:

```bash
npm run lint
```

## Biến môi trường

Sao chép tệp mẫu `frontend/.env.example` thành `frontend/.env.local` nếu cần thay đổi địa chỉ backend:

- `NEXT_PUBLIC_API_BASE_URL`: Địa chỉ gốc của Spring Boot REST API, mặc định là `http://localhost:8080`.

## Cấu trúc thư mục

```text
frontend/
|-- .env.example
|-- .gitignore
|-- eslint.config.mjs
|-- next.config.ts
|-- package.json
|-- tsconfig.json
|-- README.md
\-- src/
    |-- app/
    |   |-- globals.css
    |   |-- layout.tsx
    |   |-- page.tsx
    |   |-- not-found.tsx
    |   |-- error.tsx
    |   \-- cong-thuc/
    |       |-- loading.tsx
    |       |-- page.tsx
    |       \-- [slug]/
    |           \-- page.tsx
    |-- components/
    |   |-- ErrorBox.tsx
    |   |-- FilterForm.tsx
    |   |-- Footer.tsx
    |   |-- Header.tsx
    |   |-- MetaChip.tsx
    |   |-- Pagination.tsx
    |   |-- RecipeCard.tsx
    |   |-- RecipeContent.tsx
    |   \-- SectionTitle.tsx
    \-- lib/
        |-- api.ts
        |-- labels.ts
        \-- types.ts
```
