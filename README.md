# BairHo

Motorcycle rental marketplace for Bangladesh.

## Getting started

Requirements: Node.js (LTS recommended), Git, and the **Expo Go** app on your phone.

```bash
npm install
cp apps/mobile/.env.example apps/mobile/.env   # optional until Milestone 1
npm run mobile
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS). Your phone and computer must be on the same Wi-Fi.

Admin dashboard (sample data, no login yet):

```bash
npm run admin   # then open http://localhost:3000
```

## Workspace

- `apps/mobile` – Expo React Native app
- `apps/admin` – Next.js admin dashboard (staff)
- `packages/shared` – shared constants, formatting, schemas
- `docs/ARCHITECTURE.md` – architecture and milestone plan
- `docs/FRONTEND_REPORT.md` – screen list, navigation map, test report and open issues (M13)
