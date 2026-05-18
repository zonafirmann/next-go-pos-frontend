# 🛒 Enterprise Smart POS (Frontend Client)

![Next.js](https://img.shields.io/badge/Next.js%2016-black?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-4A3629?style=for-the-badge&logo=bear&logoColor=white)

The official frontend client for the Enterprise Smart POS system. Built entirely on **Next.js 16 (App Router)** utilizing the revolutionary Turbopack engine for lightning-fast compilation. 

## 🚀 Technical Highlights
* **Modern State Management:** Powered by `Zustand` with local storage persistence (`zustand/middleware`), ensuring cart data and JWT tokens survive page reloads.
* **Next-Gen Styling:** Engineered with the newly released **Tailwind CSS v4 (Oxide engine)**, resulting in zero-config, highly optimized pure CSS styling.
* **Secure API Integration:** Implements strict Bearer Token (JWT) injection on every protected route via Next.js client-side fetching.
* **Concurrent Checkout Processing:** Uses asynchronous `Promise.all` primitives to handle multi-item basket checkouts simultaneously against the Go backend.

## ⚙️ Development Setup
1. Clone the repository.
2. Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8080/api