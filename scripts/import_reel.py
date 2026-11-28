# -*- coding: utf-8 -*-
# Importe de VRAIES entreprises artisanales de l'alimentaire depuis l'API officielle
# Recherche d'entreprises (data.gouv.fr, SIRENE) et produit un fichier SQL pour D1.
# Usage : python import_reel.py <departement> [out.sql]
#   ex : python import_reel.py 60 scripts/import_reel.sql
import sys, json, time, urllib.request, urllib.parse

API = "https://recherche-entreprises.api.gouv.fr/search"

# NAF (code APE) -> métier affiché
NAF_METIER = {
    "10.71A": "Boulanger-pâtissier", "10.71B": "Boulanger-pâtissier", "10.71C": "Boulanger-pâtissier",
    "10.71D": "Pâtissier", "47.24Z": "Boulanger-pâtissier",
    "47.22Z": "Boucher-charcutier", "10.13A": "Charcutier-traiteur", "10.13B": "Charcutier-traiteur",
    "47.29Z": "Épicerie fine artisanale", "10.51C": "Fromager", "10.51D": "Fromager",
    "47.23Z": "Poissonnier", "10.20Z": "Poissonnier",
    "10.82Z": "Chocolatier-confiseur", "47.25Z": "Caviste", "11.02A": "Caviste", "11.05Z": "Brasseur artisanal",
    "10.83Z": "Torréfacteur", "47.21Z": "Primeur", "10.39B": "Conserverie artisanale", "10.52Z": "Glacier artisanal",
}
DEP_REGION = {
    "60": "Hauts-de-France", "02": "Hauts-de-France", "59": "Hauts-de-France", "62": "Hauts-de-France", "80": "Hauts-de-France",
    "75": "Île-de-France", "77": "Île-de-France", "78": "Île-de-France", "91": "Île-de-France", "92": "Île-de-France", "93": "Île-de-France", "94": "Île-de-France", "95": "Île-de-France",
    "69": "Auvergne-Rhône-Alpes", "33": "Nouvelle-Aquitaine", "13": "Provence-Alpes-Côte d'Azur", "35": "Bretagne",
    "67": "Grand Est", "31": "Occitanie", "44": "Pays de la Loire", "21": "Bourgogne-Franche-Comté", "37": "Centre-Val de Loire", "14": "Normandie",
}

def fetch(naf, dep, page):
    qs = urllib.parse.urlencode({"activite_principale": naf, "departement": dep, "per_page": 25, "page": page})
    req = urllib.request.Request(API + "?" + qs, headers={"User-Agent": "terroir-direct-import/1.0"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.load(r)

def esc(s):
    return (s or "").replace("'", "''")

def main():
    dep = sys.argv[1] if len(sys.argv) > 1 else "60"
    out = sys.argv[2] if len(sys.argv) > 2 else "scripts/import_reel.sql"
    region = DEP_REGION.get(dep, "")
    seen = {}
    for naf, metier in NAF_METIER.items():
        for page in range(1, 41):
            try:
                d = fetch(naf, dep, page)
            except Exception as e:
                print("warn", naf, page, e, file=sys.stderr); break
            res = d.get("results", [])
            if not res:
                break
            for r in res:
                s = r.get("siege") or {}
                cp = (s.get("code_postal") or "")
                if cp[:2] != dep:
                    continue
                if (s.get("etat_administratif") or r.get("etat_administratif")) != "A":
                    continue
                siren = r.get("siren")
                if not siren or siren in seen:
                    continue
                name = s.get("nom_commercial") or (s.get("liste_enseignes") or [None])[0] or r.get("nom_complet") or ""
                bio = 1 if (s.get("liste_id_bio")) else 0
                seen[siren] = {
                    "siren": siren, "nom": name.title() if name.isupper() else name, "metier": metier,
                    "naf": s.get("activite_principale") or naf, "adresse": s.get("geo_adresse") or s.get("adresse") or "",
                    "cp": cp, "ville": (s.get("libelle_commune") or "").title(), "departement": dep, "region": region,
                    "lat": s.get("latitude"), "lon": s.get("longitude"),
                    "effectif": r.get("tranche_effectif_salarie") or "", "bio": bio,
                    "date_creation": s.get("date_creation") or r.get("date_creation") or "",
                }
            if len(res) < 25:
                break
            time.sleep(0.12)
    rows = list(seen.values())
    with open(out, "w", encoding="utf-8") as f:
        f.write("-- Import réel dept %s : %d entreprises\n" % (dep, len(rows)))
        for r in rows:
            lat = r["lat"] if r["lat"] not in (None, "") else "NULL"
            lon = r["lon"] if r["lon"] not in (None, "") else "NULL"
            f.write(
                "INSERT OR REPLACE INTO artisans_reels (siren,nom,metier,naf,adresse,cp,ville,departement,region,lat,lon,effectif,bio,actif,date_creation) VALUES ("
                "'%s','%s','%s','%s','%s','%s','%s','%s','%s',%s,%s,'%s',%d,1,'%s');\n" % (
                    esc(r["siren"]), esc(r["nom"]), esc(r["metier"]), esc(r["naf"]), esc(r["adresse"]),
                    esc(r["cp"]), esc(r["ville"]), esc(r["departement"]), esc(r["region"]), lat, lon,
                    esc(r["effectif"]), r["bio"], esc(r["date_creation"])
                ))
    print("OK %d entreprises -> %s" % (len(rows), out))

if __name__ == "__main__":
    main()
