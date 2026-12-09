# -*- coding: utf-8 -*-
"""PPI17 — Grille AMDEC complétée (07/12/2026).
Part de la grille du groupe (« PPi17 Grille_AMDEC.xlsx », dossier partagé, 07/12 10 h 03) : ce que le groupe a écrit
est conservé tel quel ; seules les cellules vides sont remplies et les lignes 10 à 16 complétées ou ajoutées.
Usage : py -I build_ppi17_amdec.py <grille du groupe .xlsx> <sortie .xlsx>
Écrit un script PowerShell qui pilote Excel (COM) : mise en forme et formules de la grille d'origine gardées."""
import json, os, subprocess, sys, tempfile

# ligne Excel -> {colonne: valeur} ; une cellule déjà remplie par le groupe n'est jamais écrasée.
LIGNES = {
 2: {"D": "Exposition des coordonnées des particuliers (nom, e-mail, téléphone des demandes) ; perte de confiance ; sanction CNIL possible",
     "E": "Faille applicative, jeton d'administration divulgué, export CSV partagé sans précaution",
     "F": 9, "G": 2, "H": 5, "J": "Q : confiance ruinée ; C : amende, mise en conformité",
     "K": "Jeton admin secret et changé à chaque passation ; limitation de débit et en-têtes de sécurité ; données minimales, consentement, purge à 12 mois ; exports CSV gardés sur le OneDrive du groupe",
     "L": "A. VIEILLOT", "M": "18/12/2026"},
 3: {"J": "Q : objectif SMART non atteint (100 artisans prêts, 5 à 15 demandes acceptées au 30/06/2028) ; D : GO / NO GO compromis",
     "K": "Densifier un seul territoire (Oise) ; visites d'artisans avec la CMA ; approche concierge (l'équipe relaie les premières demandes) ; communication via le réseau UniLaSalle et l'entourage",
     "L": "L. COUSIN", "M": "11/01/2027"},
 4: {"C": "Site indisponible ou quotas gratuits dépassés (base Cloudflare D1, API Recherche d'entreprises)",
     "D": "Recherche et demandes impossibles pendant les tests ou la démonstration de l'oral",
     "E": "Panne de l'hébergeur, pic de trafic, quotas (5 M lectures/jour D1, 7 requêtes/s API), erreur de mise en ligne",
     "F": 7, "G": 3, "H": 2, "J": "Q : démonstration ratée ; D : tests décalés",
     "K": "Tests automatisés avant chaque mise en ligne ; supervision des adresses ; cache des réponses ; vidéo de secours pour l'oral",
     "L": "A. VIEILLOT", "M": "Continu (S50 → S04)"},
 5: {"J": "Q : fonctionnalité à modifier ; D : retard",
     "K": "Veille réglementaire continue (PPI14 : DSA, art. L111-7 code conso) ; page « classement des résultats » publiée",
     "L": "A. VIEILLOT", "M": "Revue à chaque jalon"},
 6: {"C": "Indisponibilité des membres (alternance) ; compétences techniques concentrées sur une personne",
     "D": "Tâches non faites, retards, blocage si le responsable technique est absent",
     "E": "Rythme école/entreprise, examens, charge de travail inégale, absence de binôme",
     "F": 7, "G": 6, "H": 4, "J": "D : retards ; Q : livrables moins aboutis",
     "K": "RACI et macroplanning (PPI22) ; point d'équipe hebdomadaire ; binôme sur la partie technique ; documentation (SETUP.md)",
     "L": "Chef de projet", "M": "Hebdomadaire"},
 7: {"F": 6, "G": 4, "H": 3, "J": "Q : mauvaise expérience, plaintes",
     "K": "Tests automatisés et recette avant le pilote ; code de suivi pour chaque demande ; paiement hors périmètre du pilote (pas de prestataire de paiement)",
     "L": "A. VIEILLOT", "M": "Recette S51"},
 8: {"F": 4, "G": 5, "H": 5, "J": "Q : demandes incomplètes, fiches mal remplies",
     "K": "Guide d'une page pour les artisans ; accompagnement lors de la visite ; contrôle des fiches avant publication",
     "L": "L. COUSIN", "M": "S51"},
 9: {"A": "7 bis", "F": 6, "G": 5, "H": 4, "I": "=PRODUCT(F9:H9)",
     "J": "Q : abandon du parcours ; objectif « au moins 6 testeurs sur 10 envoient une demande » manqué",
     "K": "10 tests utilisateurs chronométrés ; corrections avant l'ouverture du pilote ; parcours court",
     "L": "L. COUSIN", "M": "J4 – 15/01/2027"},
 10: {"D": "Démonstration ou saisie impossible sur le moment", "E": "Wi-Fi de l'école filtré, réseau mobile faible chez l'artisan",
      "F": 5, "G": 2, "H": 3, "J": "D : visite ou démonstration à refaire",
      "K": "Site installable qui s'ouvre hors ligne ; partage de connexion ; vidéo de secours", "L": "A. VIEILLOT", "M": "Avant l'oral"},
 11: {"A": "8 bis", "D": "Flyers et affiches indisponibles pour les visites", "E": "Imprimante de l'école ou budget impressions épuisé",
      "F": 2, "G": 2, "H": 2, "I": "=PRODUCT(F11:H11)", "J": "C : surcoût faible",
      "K": "Supports numériques (QR code) ; supports imprimés prévus au budget (≈ 200 €)", "L": "L. GOUSSANOU", "M": "S51"},
 12: {"C": "Empreinte numérique et impressions du projet", "D": "Image du projet en contradiction avec le circuit court",
      "E": "Requêtes inutiles, images lourdes, impressions en nombre",
      "F": 2, "G": 4, "H": 5, "J": "Q : image", "K": "Site léger et mis en cache ; impressions limitées ; déplacements groupés",
      "L": "Équipe", "M": "Jalons"},
 13: {"C": "Modèle économique non viable après le pilote",
      "D": "Service arrêté après le concours faute de revenus pour le faire vivre",
      "E": "Gratuité promise aux artisans ; abonnement ou commission non testés ; coûts futurs (domaine, hébergement payant)",
      "F": 7, "G": 5, "H": 4, "J": "C : pas de financement ; Q : pérennité du projet",
      "K": "Tester en entretien l'acceptation d'un abonnement par paliers (conseil de l'enseignante, PPI15) ; chiffrer les coûts au-delà des offres gratuites ; arbitrage au GO / NO GO",
      "L": "I. AOUICH", "M": "GO / NO GO S51"},
 14: {"B": "Risque données", "C": "Fiche d'établissement erronée (fermé, mauvaise activité)",
      "D": "Particulier envoyé vers un commerce fermé ; perte de confiance", "E": "Données SIRENE mal lues ou pas à jour, mise à jour irrégulière",
      "F": 6, "G": 5, "H": 4, "J": "Q : fiabilité, promesse « vérifié » contredite",
      "K": "Filtre établissements actifs ; date de mise à jour affichée ; bouton de signalement ; réimport mensuel", "L": "A. VIEILLOT", "M": "S50"},
 15: {"B": "Risque juridique", "C": "Nom ou marque déjà utilisé",
      "D": "Changement de nom forcé, supports à refaire", "E": "Société TERROIR DIRECT existante (SIREN 988 871 430) : projet renommé Providelly le 07/12 ; Providelly pas encore vérifié à l'INPI",
      "F": 6, "G": 4, "H": 3, "J": "C : dépôt de marque, supports ; D : retard", "K": "Recherche d'antériorité INPI de « Providelly » avant tout support ; nom de domaine réservé",
      "L": "I. AOUICH", "M": "S50"},
 16: {"B": "Risque juridique", "C": "Non-conformité RGPD", "D": "Mise en demeure, perte de confiance",
      "E": "Consentement absent, conservation trop longue, mentions incomplètes", "F": 7, "G": 3, "H": 4, "J": "Q, C",
      "K": "Case de consentement obligatoire ; mentions et durée de conservation affichées ; purge à 12 mois ; registre des traitements",
      "L": "A. VIEILLOT", "M": "S50"},
 17: {"B": "Risque planning", "C": "Entretiens (5 particuliers + 5 artisans) non menés avant le GO / NO GO",
      "D": "Hypothèses H1 et H2 non vérifiées ; décision GO / NO GO sans preuve", "E": "Disponibilité des artisans en décembre (fêtes), guides d'entretien tardifs",
      "F": 7, "G": 6, "H": 3, "J": "D : jalon S51 décalé ; Q : dossier sans preuve",
      "K": "Guides prêts (PPI23) ; rendez-vous pris en S50 ; entretiens par téléphone si besoin ; suivi dans le tableau n°15", "L": "S. EL MAZIANI, W. KHALDI", "M": "S51 (18/12/2026)"},
 18: {"B": "Risque budget", "C": "Dépassement du budget (≈ 885 €, plancher ≈ 315 €)", "D": "Dépenses à la charge des membres", "E": "Déplacements plus nombreux, domaine, impressions",
      "F": 3, "G": 2, "H": 2, "J": "C", "K": "Suivi des dépenses dans le macrobudget (PPI22) ; déplacements groupés", "L": "Chef de projet", "M": "Jalons"},
 19: {"B": "Risque concours", "C": "Dossier Uni4Challenge incomplet ou déposé en retard", "D": "Candidature refusée",
      "E": "Rédaction tardive, résultats des tests manquants", "F": 9, "G": 2, "H": 2, "J": "D, Q",
      "K": "Plan du dossier en S51 ; relecture croisée en S02 ; dépôt 2 jours avant l'échéance", "L": "I. AOUICH", "M": "J5 – 22/01/2027"},
}
# lignes 13 à 19 : la grille porte déjà les numéros 10 à 16 en A13:A19 ; la formule de criticité est ajoutée.
for r in range(13, 20):
    LIGNES[r].setdefault("I", f"=PRODUCT(F{r}:H{r})")


def main(src, dst):
    if os.path.exists(dst):
        os.remove(dst)
    data = json.dumps({str(k): v for k, v in LIGNES.items()}, ensure_ascii=False)
    tmp = tempfile.mkdtemp()
    jf = os.path.join(tmp, "amdec.json")
    open(jf, "w", encoding="utf-8").write(data)
    ps = os.path.join(tmp, "amdec.ps1")
    open(ps, "w", encoding="utf-8-sig").write(r'''
param($src, $dst, $jf)
Copy-Item -LiteralPath $src -Destination $dst -Force
$d = Get-Content -LiteralPath $jf -Raw -Encoding UTF8 | ConvertFrom-Json
$xl = New-Object -ComObject Excel.Application; $xl.Visible = $false; $xl.DisplayAlerts = $false
$wb = $xl.Workbooks.Open($dst); $ws = $wb.Worksheets.Item("AMDEC")
$n = 0
foreach ($p in $d.PSObject.Properties) {
  $r = [int]$p.Name
  foreach ($c in $p.Value.PSObject.Properties) {
    $cell = $ws.Range($c.Name + $r)
    if ([string]$cell.Formula -ne "" -and -not ($c.Name -eq "I" -and [string]$cell.Formula -like "=*")) { continue }
    if ($c.Name -eq "I" -and [string]$cell.Formula -like "=*") { continue }
    if ($c.Name -eq "M") { $cell.NumberFormat = "@"; $cell.Value2 = [string]$c.Value } else { $cell.Formula = [string]$c.Value }
    $cell.WrapText = $true; $n++
  }
}
# mise en forme des nouvelles lignes calquée sur la ligne 3
$ws.Range("A3:M3").Copy() | Out-Null; $ws.Range("A13:M19").PasteSpecial(-4122) | Out-Null
$ws.Columns.Item(1).ColumnWidth = 6; $ws.Columns.Item(12).ColumnWidth = 14; $ws.Columns.Item(13).ColumnWidth = 14
$ws.Range("A2:M19").VerticalAlignment = -4160
$ws.Range("A2:M19").Rows.AutoFit() | Out-Null
$ws.PageSetup.Orientation = 2; $ws.PageSetup.Zoom = $false; $ws.PageSetup.FitToPagesWide = 1; $ws.PageSetup.FitToPagesTall = $false
$wb.Save(); $wb.Close($true); $xl.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($xl) | Out-Null
"cellules remplies : $n"
''')
    out = subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps, src, dst, jf],
                         capture_output=True, text=True, encoding="utf-8", errors="replace")
    print(out.stdout.strip(), out.stderr.strip()[-800:])


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]))
