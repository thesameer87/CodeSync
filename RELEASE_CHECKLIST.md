# Release Checklist

## Automated Checklist
*(Run `npm run release`)*

- [ ] Build succeeds (`npm run build`)
- [ ] Lint succeeds (`npm run lint`)
- [ ] Tests pass (`npm run test`)
- [ ] Manifest version updated (`1.0.0`)
- [ ] Package.json version updated (`1.0.0`)
- [ ] ZIP generated (`codesync-v1.0.0.zip`) without dev artifacts

## Repository Verification
- [ ] CHANGELOG updated
- [ ] README updated
- [ ] LICENSE present
- [ ] Icons verified in `public/`

## Manual QA
*(Load unpacked extension from `dist/` into Chrome to verify)*

- [ ] GitHub authentication succeeds (Valid PAT)
- [ ] Invalid PAT gracefully rejected/logged
- [ ] Offline recovery: Queue restores on browser restart
- [ ] Solve Easy problem syncs correctly
- [ ] Solve Medium problem syncs correctly
- [ ] AI Enabled: Explanation injected correctly
- [ ] AI Disabled: Explanation skipped seamlessly
- [ ] Options page reflects state accurately
- [ ] Popup UI updates dynamically

## Publishing
- [ ] Git tag created (`git tag v1.0.0`)
- [ ] GitHub Release published (with `.zip` attached)
- [ ] Chrome Web Store package uploaded
