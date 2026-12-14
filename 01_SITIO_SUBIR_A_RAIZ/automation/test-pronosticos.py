import datetime as dt,unittest
from pronosticos import parse_bulletin
class TestForecast(unittest.TestCase):
    def test_documented_table(self):
        sample='''1.1. Pronóstico semanal de alturas hidrométricas del río Paraguay\nEstación / Fecha    07 dic    14 dic   21 dic\nBahía Negra   3,68 +01    3,78  3,85\nConcepción   6,92 +06    7,23  7,56\nAsunción   5,32 +20    5,79  5,98\nAlberdi    6,22 +17   6,77 7,03\nRango de Incertidumbre: +/-20cm'''
        d=parse_bulletin(sample,dt.date(2026,12,7),'https://www.meteorologia.gov.py/wp-content/uploads/2026/12/Boletin_hidrologico_07dic2026.pdf')
        self.assertEqual(d['points'],[{'fecha':'2026-12-14','nivel':5.79},{'fecha':'2026-12-21','nivel':5.98}]);self.assertEqual(d['uncertainty'],.2)
    def test_wrong_issue(self):
        with self.assertRaises(ValueError):parse_bulletin('Estación / Fecha 07 dic 14 dic 21 dic\nAsunción 5,32 +20 5,79 5,98',dt.date(2026,12,14),'test')
    def test_malformed(self):
        with self.assertRaises(ValueError):parse_bulletin('Estación / Fecha 07 dic 14 dic 21 dic\nAsunción 5,32 +20 5,79',dt.date(2026,12,7),'test')
    def test_new_year(self):
        d=parse_bulletin('Estación / Fecha 28 dic 04 ene 11 ene\nAsunción 7,80 +20 8,01 8,10',dt.date(2026,12,28),'test');self.assertEqual(d['points'][0]['fecha'],'2027-01-04')
if __name__=='__main__':unittest.main()
