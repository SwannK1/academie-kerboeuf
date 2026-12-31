"""Studio local de l’Académie. Aucun serveur, aucun envoi."""
import datetime
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import unicodedata
import uuid

import fitz

ROOT = Path(__file__).resolve().parents[2]
HOME = Path.home() / "Library/Application Support/Academie Kerboeuf/Studio"
LEVELS = {l: str(i) for i, group in enumerate(
    ("ps ms gs", "cp ce1 ce2", "cm1 cm2 6e", "5e 4e 3e"), 1)
    for l in group.split()}
SUBJECTS = dict(zip("francais maths langage sciences hg-emc langues arts eps".split(),
                    ["Français", "Maths", "Langage", "Sciences", "Histoire-géo et EMC", "Anglais", "Arts", "EPS"]))
TYPES = dict(zip("lecon exercices evaluation atelier grille parent texte fiche".split(),
                 ["Leçon", "Exercices", "Évaluation", "Atelier", "Grille", "Parents", "Texte", "Fiche"]))
LIMIT = 16 * 1024**2


def read(path, default):
    return json.loads(path.read_text()) if path.exists() else default


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        f.write(data if isinstance(data, bytes) else
                (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode())
    os.replace(f.name, path)


def digest(blob):
    return hashlib.sha256(blob).hexdigest()


def slug(s):
    t = unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()
    return re.sub("[^a-z0-9]+", "-", t).strip("-")


class Studio:
    def __init__(self, root=ROOT, home=HOME):
        self.home = home
        home.mkdir(parents=True, exist_ok=True, mode=0o700)
        self.lock = (home / ".lock").open("a")
        try:
            fcntl.flock(self.lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            self.lock.close()
            raise
        self.index = root / "content/studio.json"
        self.public = root / "public/studio"
        if self.public.is_symlink() or self.index.is_symlink():
            raise ValueError("Lien symbolique refusé.")
        self.local = home / "journal.json"
        self.rows = read(self.local, {})
        self.catalog = read(self.index, [])
        self.before = read(self.index, [])
        self.root = root

    def add(self, path, replace=None):
        if path.suffix.lower() != ".pdf" or not path.is_file() or path.stat().st_size > LIMIT:
            raise ValueError("PDF de 16 Mio maximum attendu.")
        data = path.read_bytes()
        if not data.startswith(b"%PDF-"):
            raise ValueError("Format PDF attendu.")
        key = digest(data)
        for rid, versions in self.rows.items():
            for n, v in enumerate(versions):
                if v["key"] == key:
                    return rid, n, False
        with fitz.open(stream=data, filetype="pdf") as src, fitz.open() as out:
            if src.needs_pass or src.is_repaired or not 1 <= len(src) <= 40 or src.embfile_count() or src.get_ocgs():
                raise ValueError("PDF non pris en charge (protection, réparation, calques, pièce jointe ou plus de 40 pages).")
            for page in src:
                if page.first_annot or page.first_widget or page.get_links() or max(page.rect) > 1600:
                    raise ValueError("Retirer liens, annotations et champs ou vérifier le format des pages.")
                # Normalize rotation before importing the page into its display rectangle.
                if page.rotation:
                    page.remove_rotation()
                dest = out.new_page(width=page.rect.width, height=page.rect.height)
                if page.get_contents():
                    dest.show_pdf_page(page.rect, src, page.number)
            out.scrub()
            clean = out.tobytes(garbage=4, deflate=True)
            if len(clean) > LIMIT:
                raise ValueError("PDF de diffusion trop volumineux.")
            pages = len(out)
            sample = " ".join(out[0].get_text().split())[:100]
        rid = replace or "studio-" + uuid.uuid4().hex[:16]
        previous = self.rows.get(rid, [{}])[-1]
        title = re.sub("[-_]+", " ", path.stem)[:100]
        words = slug(title + " " + sample).split("-")
        proposal = next((w for w in words if w in LEVELS), "")
        fields = previous.get("fields", dict(title=title, level=proposal, objective="", domain="", collectionTitle="")).copy()
        save(self.home / (key + ".pdf"), clean)
        self.rows.setdefault(rid, []).append(dict(key=key, source=str(path), sha=digest(clean),
                                                 pages=pages, fields=fields))
        save(self.local, self.rows)
        return rid, len(self.rows[rid])-1, True

    def proof(self, version):
        path = self.home / (version["key"] + ".pdf")
        if digest(path.read_bytes()) != version["sha"]:
            raise ValueError("Copie altérée. Contrôler le fichier source.")
        return path

    def apply(self, rid, version=None, fields=None):
        if read(self.index, []) != self.before:
            raise ValueError("Catalogue modifié ailleurs. Relancer le studio.")
        old = next((u for u in self.catalog if u["id"] == rid), None)
        new = [u for u in self.catalog if u["id"] != rid]
        target = None
        if old:
            href = old["files"][0]["href"]
            if not re.fullmatch("/studio/" + re.escape(rid) + r"-[a-f0-9]{16}\.pdf", href):
                raise ValueError("Adresse inconnue.")
            prior = self.public / Path(href).name
            if not prior.is_file() or not prior.name.endswith(digest(prior.read_bytes())[:16]+".pdf"):
                raise ValueError("Version de diffusion modifiée. Vérifier le dépôt.")
        if version:
            if version not in self.rows.get(rid, []):
                raise ValueError("Version étrangère à cette fiche.")
            if not fields or any(not isinstance(fields.get(k), str) or len(fields[k]) > 200 or
                                 (k != "collectionTitle" and not fields[k].strip())
                                 for k in ("title", "domain", "objective", "collectionTitle")):
                raise ValueError("Vérifier le titre, la notion, l’objectif et la collection.")
            if fields.get("level") not in LEVELS or fields.get("subject") not in SUBJECTS or fields.get("kind") not in TYPES:
                raise ValueError("Niveau, matière ou type de document incorrect.")
            v = dict(version, fields=fields)
            data = self.proof(v).read_bytes()
            target = self.public / (rid + "-" + v["sha"][:16] + ".pdf")
            if target.exists() and digest(target.read_bytes()) != v["sha"]:
                raise ValueError("Conflit de fichier.")
            label = fields["collectionTitle"]
            cid = "studio-" + slug(label)
            if label and (not slug(label) or any(cid in u["collections"] and u.get("collectionTitle") != label for u in new)):
                raise ValueError("Nom de collection ambigu. Reprendre le nom exact.")
            unit = {k: fields[k] for k in ("title", "level", "objective", "domain", "subject", "collectionTitle")}
            unit.update(id=rid, cycle=LEVELS[fields["level"]], status="publiee",
                        validatedAt=datetime.date.today().isoformat(), preview=None,
                        collections=[cid] if label else [],
                        files=[dict(type=fields["kind"], pages=v["pages"], href="/studio/"+target.name)])
            new.append(unit)
            if v != self.rows[rid][-1]:
                self.rows[rid].append(v)
                save(self.local, self.rows)
            save(target, data)
        try:
            save(self.index, new)
        except OSError:
            if target and (not old or target != prior):
                target.unlink(missing_ok=True)
            raise
        self.before = self.catalog = new
        if old and prior != target:
            prior.unlink()


DIALOG = '''
on run args
set op to item 1 of args
set msg to item 2 of args
if op is "files" then
    set paths to choose file with prompt msg of type {"com.adobe.pdf"} with multiple selections allowed
    set resultList to {}
    repeat with p in paths
        set end of resultList to POSIX path of p
    end repeat
    set AppleScript's text item delimiters to ASCII character 30
    return resultList as text
else if op is "ask" then
    return text returned of (display dialog msg default answer (item 3 of args) with title "Académie · Studio")
else if op is "pick" then
    set sel to choose from list (items 3 thru -1 of args) with prompt msg with title "Académie · Studio"
    if sel is false then error number -128
    return item 1 of sel
else
    display dialog msg buttons {"OK"} default button 1 with title "Académie · Studio"
    return ""
end if
end run
'''


class Cancel(Exception):
    pass


def dialog(op, message, *args):
    p = subprocess.run(["/usr/bin/osascript", "-e", DIALOG, op, message, *args],
                       capture_output=True, text=True)
    if p.returncode:
        if "-128" in p.stderr:
            raise Cancel()
        raise RuntimeError(p.stderr)
    return p.stdout.rstrip("\n")


def pick(message, options):
    labels = [str(n) + ". " + label for n, label in enumerate(options.values(), 1)]
    return list(options)[labels.index(dialog("pick", message, *labels))]


def files():
    return [Path(p) for p in dialog("files", "Choisir les PDF à examiner").split(chr(30))]


def edit(s, rid, v):
    subprocess.run(["/usr/bin/open", "-a", "Preview", str(s.proof(v))], check=True)
    f = v["fields"].copy()
    for k, label in [("title", "Titre public"), ("domain", "Notion ou domaine"), ("objective", "Objectif pédagogique"),
                     ("collectionTitle", "Collection facultative · même orthographe pour regrouper les fiches")]:
        f[k] = dialog("ask", label, f[k]).strip()
        if (not f[k] and k != "collectionTitle") or len(f[k]) > 200:
            raise ValueError("Champ obligatoire vide ou texte supérieur à 200 caractères.")
    for k, label, options in [("level", "Niveau", {a:a.upper() for a in LEVELS}),
                              ("subject", "Matière", SUBJECTS), ("kind", "Type de support", TYPES)]:
        f[k] = pick(label + " · suggestion à vérifier : " + options.get(f.get(k), "aucune"), options)
    action = pick(f["title"] + "\n" + str(v["pages"]) +
                  " page(s). Avant validation, contrôler chaque page, les droits, l’absence de données privées et la justesse pédagogique.",
                  {"draft":"Garder en brouillon", "ok":"Contrôles effectués · préparer pour publication locale"})
    if action == "draft":
        s.rows[rid].append(dict(v, fields=f))
        save(s.local, s.rows)
    else:
        s.apply(rid, v, f)
        dialog("info", "Catalogue local mis à jour. La mise en ligne reste à faire.")


def main():
    os.umask(0o077)
    try:
        s = Studio()
    except BlockingIOError:
        dialog("info", "Le Studio est déjà ouvert. Reprendre la fenêtre existante.")
        return
    while True:
        try:
            op = pick("Studio local · aucun envoi automatique", {
                "add":"Importer des PDF", "edit":"Aperçu, classement et validation",
                "replace":"Remplacer le PDF", "restore":"Reprendre une ancienne version",
                "remove":"Retirer du catalogue local", "quit":"Quitter"})
            if op == "quit":
                return
            if op == "add":
                report = []
                for p in files():
                    try:
                        rid, n, added = s.add(p)
                        report.append(("Brouillon · " if added else "Déjà importé · ") + s.rows[rid][n]["fields"]["title"])
                    except Exception as e:
                        report.append("Refus · " + p.name + " · " + str(e))
                dialog("info", "\n".join(report) + "\nChoisir ensuite Aperçu, classement et validation.")
                continue
            active = {u["id"]:u for u in s.catalog}
            choices = {k: ("Au catalogue · " if k in active else "Privé · ") + vs[-1]["fields"]["title"] + " · " + k[-5:]
                       for k, vs in s.rows.items() if op != "remove" or k in active}
            if not choices:
                dialog("info", "Aucune ressource pour cette action.")
                continue
            rid = pick("Choisir une fiche · le dernier brouillon peut différer du catalogue", choices)
            versions = s.rows[rid]
            n = len(versions)-1
            if op == "remove":
                if pick("Retirer « "+active[rid]["title"]+" » ?", {False:"Annuler", True:"Retirer et conserver l’historique privé"}):
                    s.apply(rid)
                    dialog("info", "Retrait local effectué. Redéployer pour modifier le site.")
                continue
            if op == "restore":
                n = pick("Choisir une version à vérifier", {i:str(i+1) + " · " + v["fields"]["title"]+" · "+v["key"][:8]+" · "+v["fields"]["domain"] for i,v in enumerate(versions)})
            if op == "replace":
                selected = files()
                if len(selected) != 1:
                    raise ValueError("Choisir un seul PDF de remplacement.")
                owner,n,added = s.add(selected[0], rid)
                if not added:
                    raise ValueError("PDF déjà importé. Utiliser l’historique de la fiche existante.")
            edit(s, rid, versions[n])
        except Cancel:
            continue
        except Exception as e:
            dialog("info", str(e))


if __name__ == "__main__":
    main()

