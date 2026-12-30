import hashlib, subprocess, pathlib, unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
G='0'*64
def digest(nr,gleis,K):
 def norm(v):
  f=float(v)
  return str(int(f)) if f==int(f) else str(f)
 return hashlib.sha256('|'.join([G,norm(nr),'t','TEST','x',gleis,norm(K)]).encode()).hexdigest()
class CrossPlatform(unittest.TestCase):
 def test_js_python_fmt2(self):
  r=subprocess.run(['node',str(ROOT/'tests/hash_node.cjs')],capture_output=True,text=True,check=True)
  self.assertEqual(r.stdout.strip().splitlines(),[digest(1,'a',0),digest('1','a',' 0 '),digest(1,'b',0)])
 def test_k_canonical(self):self.assertEqual(digest(1,'a',0),digest('1','a',' 0 '))
 def test_track_differs(self):self.assertNotEqual(digest(1,'a',0),digest(1,'b',0))
 def test_genesis_prev(self):self.assertEqual(len(G),64)
