"""Non-destructive checks, including the Studio menu flow with scripted selections."""
import unittest
from unittest.mock import patch
import studio as st
from studio import fitz, Path, tempfile


class Validation(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.s = st.Studio(self.root, self.root / "private")
        self.addCleanup(self.s.lock.close)
        self.p = self.root / "CE1.pdf"
        self.form = dict(level="ce1", subject="francais", kind="texte",
                         title="Le jardin", domain="Lecture", objective="Lire", collectionTitle="")

    def make(self, pages=1, rotate=0, decorate=None, text="Lire en CE1"):
        with fitz.open() as pdf:
            for n in range(pages):
                page = pdf.new_page(width=400, height=590)
                if text:
                    page.insert_text((32,52), text + str(n))
                page.set_rotation(rotate)
            if decorate:
                decorate(page)
            pdf.save(self.p)

    def draft(self):
        self.make()
        rid,n,_ = self.s.add(self.p)
        return rid,self.s.rows[rid][n]

    def test_rotated_pages(self):
        for angle in (0,90,180,270):
            with self.subTest(angle=angle):
                self.make(2,angle)
                rid,n,_ = self.s.add(self.p)
                with fitz.open(self.p) as a, fitz.open(self.s.proof(self.s.rows[rid][n])) as b:
                    self.assertEqual(len(b),2)
                    for i in range(2):
                        self.assertEqual(a[i].get_pixmap().samples,b[i].get_pixmap().samples)

    def test_blank_page(self):
        self.make(text="")
        rid,n,_ = self.s.add(self.p)
        self.assertEqual(self.s.rows[rid][n]["pages"],1)

    def test_page_and_size_limits(self):
        self.make(40)
        self.s.add(self.p)
        self.make(41)
        with self.assertRaises(ValueError):
            self.s.add(self.p)
        with self.p.open("wb") as stream:
            stream.truncate(st.LIMIT+1)
        with self.assertRaises(ValueError):
            self.s.add(self.p)
        self.assertFalse(self.s.index.exists())

    def test_annotations_and_attachments(self):
        for decorate in (lambda p:p.add_text_annot((40,40),"Commentaire privé"),
                         lambda p:p.parent.embfile_add("note.txt",b"prive"),
                         lambda p:p.insert_link(dict(kind=fitz.LINK_URI,uri="https://example.org",**{"from":fitz.Rect(1,1,80,40)}))):
            self.make(decorate=decorate)
            with self.assertRaises(ValueError):
                self.s.add(self.p)
        self.assertFalse(self.s.rows)

    def test_single_writer(self):
        with self.assertRaises(BlockingIOError):
            st.Studio(self.root,self.s.home)

    def test_foreign_catalogue_change(self):
        rid,v = self.draft()
        st.save(self.s.index,[{"id":"other"}])
        with self.assertRaises(ValueError):
            self.s.apply(rid,v,self.form)
        self.assertEqual(st.read(self.s.index,None),[{"id":"other"}])

    def test_invalid_fields_and_modified_proof(self):
        rid,v = self.draft()
        for k in ("level","kind","subject","objective","domain","title"):
            with self.assertRaises(ValueError):
                self.s.apply(rid,v,dict(self.form,**{k:""}))
        self.s.proof(v).write_bytes(b"modified")
        with self.assertRaises(ValueError):
            self.s.apply(rid,v,self.form)
        self.assertFalse(self.s.public.exists())

    def test_failed_index_write(self):
        rid,v = self.draft()
        original=st.save
        def fail(path,data):
            if path==self.s.index:
                raise OSError("simulation")
            original(path,data)
        with patch.object(st,"save",side_effect=fail), self.assertRaises(OSError):
            self.s.apply(rid,v,self.form)
        self.assertFalse(list(self.s.public.glob("*.pdf")))
        self.assertFalse(self.s.index.exists())

    def test_menu_draft_publish_cancel_withdraw_restore(self):
        self.make()
        records=[]
        sequence=iter(["add","edit","first","ce1","francais","texte","draft",
                       "edit","first","ce1","francais","texte","ok",
                       "remove","first",False,"remove","first",True,
                       "restore","first",1,"ce1","francais","texte","ok","quit"])
        def choose(msg,options):
            choice=next(sequence)
            if choice=="first":
                choice=next(iter(options))
            if choice in ("edit","remove","restore","quit"):
                records.append(len(self.s.catalog))
            self.assertIn(choice,options)
            return choice
        answers=iter(["Le jardin","Lecture","Lire",""]*3)
        def dialog(op,msg,*args):
            if op=="ask":
                return next(answers)
            if "Erreur" in msg:
                raise AssertionError(msg)
        with patch.object(st,"Studio",return_value=self.s),patch.object(st,"files",return_value=[self.p]),patch.object(st,"pick",side_effect=choose),patch.object(st,"dialog",side_effect=dialog),patch.object(st.subprocess,"run") as preview:
            st.main()
        self.assertEqual(records,[0,0,1,1,0,1])
        self.assertEqual(preview.call_count,3)
        self.assertEqual(len(list(self.s.public.glob("*.pdf"))),1)


if __name__=="__main__":
    unittest.main()
