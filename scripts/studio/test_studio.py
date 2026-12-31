from studio import Studio, fitz, Path, read, tempfile
import unittest


class TestStudio(unittest.TestCase):
    def test_cycle(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            s = Studio(root, root / "private")
            self.addCleanup(s.lock.close)
            p = root / "CE1.pdf"

            def example(text):
                with fitz.open() as pdf:
                    pdf.new_page().insert_text((50, 50), text)
                    pdf.set_metadata(dict(author="Secret"))
                    p.write_bytes(pdf.tobytes())

            example("Bonjour")
            rid, n, added = s.add(p)
            self.assertTrue(added)
            self.assertEqual(s.add(p), (rid, n, False))
            self.assertFalse(s.public.exists())
            v = s.rows[rid][0]
            with fitz.open(s.proof(v)) as doc:
                self.assertFalse(doc.metadata.get("author"))
                self.assertEqual(doc[0].get_text().strip(), "Bonjour")
            fields = dict(v["fields"], subject="francais", kind="texte",
                          collectionTitle="L’été", domain="Lecture", objective="Lire")
            s.apply(rid, v, fields)
            original = next(s.public.glob("*.pdf"))
            self.assertEqual(read(s.index, [])[0]["collections"], ["studio-lete"])
            example("Au revoir")
            self.assertEqual(s.add(p, rid)[0], rid)
            self.assertTrue(original.exists())
            s.apply(rid, s.rows[rid][-1], fields)
            self.assertFalse(original.exists())
            self.assertEqual(len(read(s.index, [])), 1)
            s.apply(rid)
            self.assertFalse(list(s.public.iterdir()))
            self.assertEqual(read(s.index, []), [])
            s.apply(rid, v, fields)
            self.assertTrue(original.exists())
            p.write_bytes(b"faux")
            with self.assertRaises(ValueError):
                s.add(p)


if __name__ == "__main__":
    unittest.main()
