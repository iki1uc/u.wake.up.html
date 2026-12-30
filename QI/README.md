# VECTOR · Cross-platform integration

- `src/App.tsx` integrates a local teleporter panel into the supplied React UI.
- `src/teleporter.ts` loads and types `im.ex.porter.teleporter.js`.
- `tests/test_teleporter.cjs`: Node transport and HALT tests.
- `tests/test_cross_platform.py`: Python versus Node SHA-256 fmt2 tests.

Run `node tests/test_teleporter.cjs` and `python -m unittest discover -s tests -p 'test_*.py'`.

App requires an existing React/Tailwind/lucide-react build. Its existing movement HALT is not yet synchronized with the transport HALT. No full browser build claimed.
