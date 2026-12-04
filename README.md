# Amurun Destiny — Portfolio (D4 TECH)

**Repository:** Personal / company portfolio for **Amurun Destiny**, Founder & CEO of **D4 TECH**  
**Live site:** typically deployed on Vercel (e.g. murundestiny.vercel.app)

---

## About

This website presents:

- Hero and brand story for **D4 TECH**  
- About, skills, services, projects, experience, gallery, testimonials, blog  
- **Hire Me** modal (budget, project type, country, contact details)  
- **Contact** form  
- Admin dashboard for editing profile, projects, and leads  

Telegram notifications can alert the owner when Hire Me / Contact forms are submitted.

---

## Roles

- **Public visitors** — browse portfolio and send inquiries  
- **Site owner (authenticated)** — dashboard to edit content and view leads  

---

## Stack

- TanStack Start / Vite React  
- Supabase (Lovable Cloud) for content and forms  
- Framer Motion, Tailwind-style utility UI  

---

## Local / deploy

```bash
bun install   # or npm install
bun run dev
bun run build
```

Configure Supabase URL and anon key in environment variables for the host.
