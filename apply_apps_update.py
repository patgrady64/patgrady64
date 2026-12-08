"""Run from the repository root; preserve unrelated local changes."""
from pathlib import Path

root = Path(__file__).resolve().parent
front = root / 'frontend/src/App.jsx'
back = root / 'backend/app.py'
old_front, old_back = front.read_text(), back.read_text()
new_front, new_back = old_front, old_back
if "import AndroidApps from './pages/AndroidApps';" not in new_front:
    marker = "import './App.css';"
    if new_front.count(marker) != 1:
        raise SystemExit('Unexpected App.jsx imports; no integration changes made.')
    new_front = new_front.replace(marker, "import AndroidApps from './pages/AndroidApps';\n" + marker, 1)
if 'if (!books) return <AndroidApps />;' not in new_front:
    marker = 'export function CatalogPage({books=false}) {'
    if new_front.count(marker) != 1:
        raise SystemExit('Unexpected catalog layout; no integration changes made.')
    new_front = new_front.replace(marker, marker + '\n  if (!books) return <AndroidApps />;\n  return <BookCatalogPage books={books} />;\n}\nfunction BookCatalogPage({books}) {', 1)
new_front = new_front.replace('Applications, utilities, extensions and games built to solve real problems.', 'Explore SinceWhen, PicRoulette and DueWhen, our independent Android apps.')
if 'app.register_blueprint(create_app_inquiries())' not in new_back:
    marker = "if __name__ == '__main__':"
    if new_back.count(marker) != 1:
        raise SystemExit('Unexpected Flask startup layout; no integration changes made.')
    new_back = new_back.replace(marker, 'from app_inquiries import create_app_inquiries\napp.register_blueprint(create_app_inquiries())\n\n' + marker, 1)
if new_front != old_front:
    front.write_text(new_front)
if new_back != old_back:
    back.write_text(new_back)
print('Apps page and inquiry endpoint installed.')
