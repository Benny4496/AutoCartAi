# Release Notes

## Version 1.0.0

**Release date:** 2026-12-11

### Highlights

- Added automated deployment to Firebase Hosting with GitHub Actions.
- Added a production build workflow that installs dependencies and runs `npm run build`.
- Deployment runs automatically on pushes to the `main` branch and can also be started manually.
- Verified that the React production build completes successfully.

### Deployment

- Hosting URL: https://react-shopping-cart-67954.web.app/
- GitHub Actions: `.github/workflows/firebase.yml`
- Firebase project: `react-shopping-cart-67954`

### Notes

- GitHub repository secret `FIREBASE_SERVICE_ACCOUNT` is required for Firebase deployment.
- The production build currently reports existing ESLint warnings but completes successfully.
