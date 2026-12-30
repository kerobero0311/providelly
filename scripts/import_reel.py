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
    "69": "Auvergne-Rhône-Alpes", "38": "Auvergne-Rhône-Alpes", "42": "Auvergne-Rhône-Alpes", "63": "Auvergne-Rhône-Alpes", "73": "Auvergne-Rhône-Alpes", "74": "Auvergne-Rhône-Alpes", "01": "Auvergne-Rhône-Alpes", "26": "Auvergne-Rhône-Alpes", "07": "Auvergne-Rhône-Alpes", "43": "Auvergne-Rhône-Alpes", "15": "Auvergne-Rhône-Alpes", "03": "Auvergne-Rhône-Alpes",
    "33": "Nouvelle-Aquitaine", "64": "Nouvelle-Aquitaine", "87": "Nouvelle-Aquitaine", "86": "Nouvelle-Aquitaine", "17": "Nouvelle-Aquitaine", "16": "Nouvelle-Aquitaine", "24": "Nouvelle-Aquitaine", "40": "Nouvelle-Aquitaine", "47": "Nouvelle-Aquitaine", "19": "Nouvelle-Aquitaine", "23": "Nouvelle-Aquitaine", "79": "Nouvelle-Aquitaine",
    "13": "Provence-Alpes-Côte d'Azur", "06": "Provence-Alpes-Côte d'Azur", "83": "Provence-Alpes-Côte d'Azur", "84": "Provence-Alpes-Côte d'Azur", "04": "Provence-Alpes-Côte d'Azur", "05": "Provence-Alpes-Côte d'Azur",
    "35": "Bretagne", "29": "Bretagne", "56": "Bretagne", "22": "Bretagne",
    "67": "Grand Est", "68": "Grand Est", "54": "Grand Est", "57": "Grand Est", "51": "Grand Est", "88": "Grand Est", "55": "Grand Est", "10": "Grand Est", "52": "Grand Est", "08": "Grand Est",
    "31": "Occitanie", "34": "Occitanie", "66": "Occitanie", "11": "Occitanie", "30": "Occitanie", "81": "Occitanie", "82": "Occitanie", "65": "Occitanie", "09": "Occitanie", "12": "Occitanie", "46": "Occitanie", "32": "Occitanie", "48": "Occitanie",
    "44": "Pays de la Loire", "49": "Pays de la Loire", "72": "Pays de la Loire", "85": "Pays de la Loire", "53": "Pays de la Loire",
    "21": "Bourgogne-Franche-Comté", "25": "Bourgogne-Franche-Comté", "71": "Bourgogne-Franche-Comté", "58": "Bourgogne-Franche-Comté", "89": "Bourgogne-Franche-Comté", "39": "Bourgogne-Franche-Comté", "70": "Bourgogne-Franche-Comté", "90": "Bourgogne-Franche-Comté",
    "37": "Centre-Val de Loire", "45": "Centre-Val de Loire", "18": "Centre-Val de Loire", "28": "Centre-Val de Loire", "36": "Centre-Val de Loire", "41": "Centre-Val de Loire",
    "14": "Normandie", "76": "Normandie", "50": "Normandie", "27": "Normandie", "61": "Normandie",
    "2A": "Corse", "2B": "Corse",
}

def fetch(naf, dep, page):
    qs = urllib.parse.urlencode({"activite_principale": naf, "departement": dep, "per_page": 25, "page": page})
    req = urllib.request.Request(API + "?" + qs, headers={"User-Agent": "providelly-import/1.0"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.load(r)

def esc(s):
    return (s or "").replace("'", "''")

def main():
    arg = sys.argv[1] if len(sys.argv) > 1 else "60"
    out = sys.argv[2] if len(sys.argv) > 2 else "scripts/import_reel.sql"
    deps = [d for d in arg.replace(",", " ").split() if d]
    seen = {}
    for dep in deps:
        region = DEP_REGION.get(dep, "")
        for naf, metier in NAF_METIER.items():
            for page in range(1, 41):
                try:
                    d = fetch(naf, dep, page)
                except Exception as e:
                    print("warn", dep, naf, page, e, file=sys.stderr); break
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
                    # Diffusion partielle (opposition INSEE) : on n'affiche pas ces entreprises.
                    if (r.get("statut_diffusion") or "O") != "O" or (s.get("statut_diffusion_etablissement") or "O") != "O":
                        continue
                    if "DIFFUSIBLE" in (r.get("nom_complet") or "").upper():
                        continue
                    siren = r.get("siren")
                    if not siren or siren in seen:
                        continue
                    # SIRENE renvoie parfois un nom commercial réduit à une espace.
                    name = (s.get("nom_commercial") or "").strip() or ((s.get("liste_enseignes") or [None])[0] or "").strip() or (r.get("nom_complet") or "").removesuffix(" ()").strip()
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
        print("  dept %s -> cumul %d" % (dep, len(seen)), file=sys.stderr)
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
